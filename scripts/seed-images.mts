import crypto from "crypto";
import { promises as fs } from "fs";
import path from "path";
import sharp from "sharp";
import { media } from "../src/lib/db.ts";
import { UPLOAD_DIR } from "../src/lib/storage/json.ts";
import { setImages } from "../src/lib/site-doc.ts";
const A: Record<string, [string, string]> = {
  "hero-desktop": ["Illustration of 1-ton, 3-ton and 5-ton lorries and a box truck on a city street at sunset", "Ilustrasi lori 1 tan, 3 tan, 5 tan dan lori kotak di jalan bandar ketika matahari terbenam"],
  "hero-mobile": ["Illustration of a 3-ton lorry and a box truck with a mover carrying a box", "Ilustrasi lori 3 tan dan lori kotak bersama pembantu mengangkat kotak"],
  "vehicle-1t": ["Illustration of a 1-ton moving lorry", "Ilustrasi lori pindah rumah 1 tan"],
  "vehicle-3t": ["Illustration of a 3-ton moving lorry", "Ilustrasi lori pindah rumah 3 tan"],
  "vehicle-5t": ["Illustration of a 5-ton moving lorry", "Ilustrasi lori pindah rumah 5 tan"],
  "vehicle-box": ["Illustration of an enclosed box truck", "Ilustrasi lori kotak tertutup"],
  "skyline-night": ["Illustration of a city skyline at night with a moving lorry", "Ilustrasi pemandangan bandar pada waktu malam dengan lori pindah"],
};
export async function seedImages() {
  if ((await media.list()).length) { console.log("Media already present, skipping images."); return; }
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const ids: Record<string, string> = {};
  for (const [name, [en, ms]] of Object.entries(A)) {
    const buf = await fs.readFile(path.join("seed-assets", `${name}.webp`));
    const meta = await sharp(buf).metadata();
    const file = crypto.randomBytes(16).toString("hex") + ".webp";
    await fs.writeFile(path.join(UPLOAD_DIR, file), buf, { mode: 0o640 });
    ids[name] = (await media.create({ file, width: meta.width!, height: meta.height!, bytes: buf.length, alt: { en, ms }, createdAt: new Date().toISOString() })).id;
  }
  await setImages({ heroDesktop: ids["hero-desktop"], heroMobile: ids["hero-mobile"], vehicles: [ids["vehicle-1t"], ids["vehicle-3t"], ids["vehicle-5t"], ids["vehicle-box"]], areas: ids["skyline-night"], cta: ids["skyline-night"] });
  console.log("Seeded 7 illustrated images into the media library.");
}
