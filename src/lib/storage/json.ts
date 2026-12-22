import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

export const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(process.cwd(), "data"));
const chains = new Map<string, Promise<unknown>>();
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Cross-process lock via exclusive lock file, plus in-process FIFO queue. */
async function withFileLock<T>(file: string, fn: () => Promise<T>): Promise<T> {
  const prev = chains.get(file) ?? Promise.resolve();
  const run = prev.catch(() => undefined).then(async () => {
    const lock = file + ".lock";
    await fs.mkdir(path.dirname(file), { recursive: true });
    const start = Date.now();
    for (;;) {
      try { const h = await fs.open(lock, "wx"); await h.close(); break; }
      catch (e) {
        if ((e as NodeJS.ErrnoException).code !== "EEXIST") throw e;
        try { const st = await fs.stat(lock); if (Date.now() - st.mtimeMs > 10_000) await fs.rm(lock, { force: true }); } catch {}
        if (Date.now() - start > 15_000) throw new Error("lock timeout");
        await sleep(15 + Math.random() * 25);
      }
    }
    try { return await fn(); } finally { await fs.rm(lock, { force: true }); }
  });
  chains.set(file, run);
  return run;
}

async function atomicWrite(file: string, data: unknown) {
  const tmp = `${file}.${process.pid}.${crypto.randomBytes(4).toString("hex")}.tmp`;
  const fh = await fs.open(tmp, "w", 0o600);
  try { await fh.writeFile(JSON.stringify(data, null, 2)); await fh.sync(); } finally { await fh.close(); }
  await fs.rename(tmp, file);
}

let lastBackupDay = "";
/** Daily backup: first write of each UTC day snapshots every data file; keeps 14 days. */
export async function dailyBackup() {
  const day = new Date().toISOString().slice(0, 10);
  if (day === lastBackupDay) return;
  lastBackupDay = day;
  const dir = path.join(DATA_DIR, "backups", day);
  try {
    await fs.access(dir); return;
  } catch {}
  try {
    await fs.mkdir(dir, { recursive: true });
    for (const f of await fs.readdir(DATA_DIR)) if (f.endsWith(".json")) await fs.copyFile(path.join(DATA_DIR, f), path.join(dir, f));
    const days = (await fs.readdir(path.join(DATA_DIR, "backups"))).sort();
    for (const d of days.slice(0, Math.max(0, days.length - 14))) await fs.rm(path.join(DATA_DIR, "backups", d), { recursive: true, force: true });
  } catch {}
}

export interface Schema<T> { parse(v: unknown): T }

/** One JSON file holding one validated document. */
export class JsonFile<T> {
  readonly file: string;
  constructor(name: string, private fallback: () => T, private schema?: Schema<T>) { this.file = path.join(DATA_DIR, `${name}.json`); }
  async read(): Promise<T> {
    try { return JSON.parse(await fs.readFile(this.file, "utf8")) as T; } catch (e) {
      if ((e as NodeJS.ErrnoException).code === "ENOENT") return this.fallback();
      throw e;
    }
  }
  async mutate<R>(fn: (d: T) => R | Promise<R>): Promise<R> {
    const r = await withFileLock(this.file, async () => {
      const d = await this.read();
      const out = await fn(d);
      const checked = this.schema ? this.schema.parse(d) : d;
      await atomicWrite(this.file, checked);
      return out;
    });
    void dailyBackup();
    return r;
  }
}

/** Repository interface: swap JsonRepository for a DB-backed class without touching the UI/API code. */
export interface Repository<T extends { id: string }> {
  list(): Promise<T[]>;
  get(id: string): Promise<T | undefined>;
  create(item: Omit<T, "id"> & { id?: string }): Promise<T>;
  /** Atomic read-check-insert: `build` sees all current rows under the lock (used for duplicate detection). */
  createWith(build: (all: T[]) => Omit<T, "id">): Promise<T>;
  update(id: string, patch: Partial<T> | ((cur: T) => Partial<T>)): Promise<T | undefined>;
  remove(id: string): Promise<boolean>;
  removeWhere(pred: (t: T) => boolean): Promise<number>;
  updateMany(ids: string[], patch: Partial<T>): Promise<number>;
}

export class JsonRepository<T extends { id: string }> implements Repository<T> {
  private f: JsonFile<T[]>;
  constructor(name: string, private schema?: Schema<T>) { this.f = new JsonFile<T[]>(name, () => []); }
  list() { return this.f.read(); }
  async get(id: string) { return (await this.f.read()).find((x) => x.id === id); }
  create(item: Omit<T, "id"> & { id?: string }) {
    return this.f.mutate((all) => {
      const rec = { ...item, id: item.id ?? crypto.randomUUID() } as T;
      if (this.schema) this.schema.parse(rec);
      if (all.some((x) => x.id === rec.id)) throw new Error("duplicate id");
      all.push(rec); return rec;
    });
  }
  createWith(build: (all: T[]) => Omit<T, "id">) {
    return this.f.mutate((all) => { const rec = { ...build(all), id: crypto.randomUUID() } as T; if (this.schema) this.schema.parse(rec); all.push(rec); return rec; });
  }
  update(id: string, patch: Partial<T> | ((cur: T) => Partial<T>)) {
    return this.f.mutate((all) => {
      const i = all.findIndex((x) => x.id === id); if (i < 0) return undefined;
      const next = { ...all[i], ...(typeof patch === "function" ? patch(all[i]) : patch), id } as T;
      if (this.schema) this.schema.parse(next);
      all[i] = next; return next;
    });
  }
  updateMany(ids: string[], patch: Partial<T>) {
    const set = new Set(ids);
    return this.f.mutate((all) => { let n = 0; all.forEach((x, i) => { if (set.has(x.id)) { all[i] = { ...x, ...patch, id: x.id }; n++; } }); return n; });
  }
  remove(id: string) { return this.f.mutate((all) => { const i = all.findIndex((x) => x.id === id); if (i < 0) return false; all.splice(i, 1); return true; }); }
  removeWhere(pred: (t: T) => boolean) { return this.f.mutate((all) => { const keep = all.filter((x) => !pred(x)); const n = all.length - keep.length; all.length = 0; all.push(...keep); return n; }); }
}
export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || path.join(process.cwd(), "uploads"));
