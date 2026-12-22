import { promises as fs } from "fs";
import path from "path";
import { DATA_DIR, UPLOAD_DIR } from "../src/lib/storage/json.ts";
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const dir = path.join(DATA_DIR, "backups", `manual-${stamp}`);
await fs.mkdir(dir, { recursive: true });
let n = 0;
for (const f of await fs.readdir(DATA_DIR)) if (f.endsWith(".json")) { await fs.copyFile(path.join(DATA_DIR, f), path.join(dir, f)); n++; }
try { await fs.cp(UPLOAD_DIR, path.join(dir, "uploads"), { recursive: true }); } catch {}
console.log(`Backed up ${n} data files (+uploads) to ${dir}`);
