// Fails (exit 1) if any image under public/ or uploads/ is not WebP or is >= 150KB. Runs before every build.
import { promises as fs } from "fs";
import path from "path";
const MAX = 150 * 1024, EXT = /\.(png|jpe?g|gif|webp|avif|svg|bmp|tiff?)$/i;
const roots = ["public", "seed-assets", process.env.UPLOAD_DIR || "uploads"];
const bad = [];
async function walk(d) {
  let es; try { es = await fs.readdir(d, { withFileTypes: true }); } catch { return; }
  for (const e of es) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { await walk(p); continue; }
    if (!EXT.test(e.name)) continue;
    const st = await fs.stat(p);
    const head = Buffer.alloc(12); const fh = await fs.open(p, "r"); await fh.read(head, 0, 12, 0); await fh.close();
    const isWebp = head.subarray(0, 4).toString() === "RIFF" && head.subarray(8, 12).toString() === "WEBP";
    if (!e.name.toLowerCase().endsWith(".webp") || !isWebp) bad.push(`${p}: not a WebP image`);
    else if (st.size >= MAX) bad.push(`${p}: ${(st.size / 1024).toFixed(1)}KB exceeds 150KB`);
  }
}
for (const r of roots) await walk(r);
if (bad.length) { console.error("Image check FAILED:\n" + bad.join("\n")); process.exit(1); }
console.log("Image check passed.");
