import sharp from "sharp";
export const MAX_BYTES = 150 * 1024;
const MAGIC: [string, number[]][] = [["jpeg", [0xff, 0xd8, 0xff]], ["png", [0x89, 0x50, 0x4e, 0x47]], ["webp", [0x52, 0x49, 0x46, 0x46]]];
export function sniff(buf: Buffer): string | null {
  for (const [t, m] of MAGIC) if (m.every((b, i) => buf[i] === b)) { if (t === "webp" && buf.subarray(8, 12).toString() !== "WEBP") continue; return t; }
  return null;
}
/** Re-encode any accepted raster image to WebP strictly under 150KB (drops metadata, never keeps scripts/SVG). */
export async function toWebp(input: Buffer, maxWidth = 1920) {
  if (!sniff(input)) throw new Error("unsupported type");
  let width = maxWidth;
  for (let attempt = 0; attempt < 12; attempt++) {
    for (const q of [82, 72, 62, 52, 42, 32]) {
      const { data, info } = await sharp(input, { limitInputPixels: 50_000_000 }).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: q, effort: 4 }).toBuffer({ resolveWithObject: true });
      if (data.length < MAX_BYTES) return { data, width: info.width, height: info.height };
    }
    width = Math.floor(width * 0.8);
    if (width < 200) break;
  }
  throw new Error("cannot compress under 150KB");
}
