import { promises as fs } from "fs";
import path from "path";
import { DATA_DIR, UPLOAD_DIR } from "../src/lib/storage/json.ts";
// Usage: npm run restore -- <backup-folder-name>   (see data/backups). Stop the app first.
const name = process.argv[2];
if (!name || !/^[\w.-]+$/.test(name)) { console.error("Usage: npm run restore -- <backup-folder-name>"); console.error("Available:", (await fs.readdir(path.join(DATA_DIR, "backups")).catch(() => [])).join(", ") || "none"); process.exit(1); }
const src = path.join(DATA_DIR, "backups", name);
await fs.access(src);
const safety = path.join(DATA_DIR, "backups", `pre-restore-${Date.now()}`);
await fs.mkdir(safety, { recursive: true });
for (const f of await fs.readdir(DATA_DIR)) if (f.endsWith(".json")) await fs.copyFile(path.join(DATA_DIR, f), path.join(safety, f));
let n = 0;
for (const f of await fs.readdir(src)) if (f.endsWith(".json")) { await fs.copyFile(path.join(src, f), path.join(DATA_DIR, f)); n++; }
try { await fs.cp(path.join(src, "uploads"), UPLOAD_DIR, { recursive: true }); } catch {}
console.log(`Restored ${n} files from ${name}. Previous state saved in ${safety}`);
