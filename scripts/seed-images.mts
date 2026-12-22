import crypto from "crypto";
import { promises as fs } from "fs";
import path from "path";
import sharp from "sharp";
import { media } from "../src/lib/db.ts";
import { UPLOAD_DIR } from "../src/lib/storage/json.ts";
import { setGallery, setImages } from "../src/lib/site-doc.ts";
import type { GalleryCat } from "../src/lib/schemas.ts";

const A: Record<string, [string, string]> = {
  "hero-desktop": ["White moving lorries with navy and orange stripes and movers carrying boxes on a sunlit Malaysian street", "Lori pindah rumah putih dengan jalur biru gelap dan oren bersama pembantu mengangkat kotak di jalan perumahan Malaysia"],
  "hero-mobile": ["Moving lorry and two movers carrying cardboard boxes on a Malaysian terrace-house street", "Lori pindah rumah bersama dua pembantu mengangkat kotak di kawasan perumahan teres Malaysia"],
  "about-team": ["Professional moving crew wrapping a sofa and carrying boxes inside a modern living room", "Pasukan pindah rumah profesional membalut sofa dan mengangkat kotak di dalam ruang tamu moden"],
  "vehicle-1t": ["1-ton moving lorry parked on a Malaysian residential driveway", "Lori pindah rumah 1 tan di halaman rumah Malaysia"],
  "vehicle-3t": ["3-ton moving lorry parked on a sunlit Malaysian residential street", "Lori pindah rumah 3 tan di jalan perumahan Malaysia"],
  "vehicle-5t": ["5-ton moving lorry parked along a modern Malaysian neighborhood road", "Lori pindah rumah 5 tan di jalan kawasan perumahan moden Malaysia"],
  "vehicle-box": ["Enclosed box truck parked outside a modern building entrance in Malaysia", "Lori kotak tertutup di hadapan bangunan moden di Malaysia"],
  "areas-bg": ["Twilight aerial view of the Kuala Lumpur and Selangor skyline and residential suburbs", "Pemandangan udara waktu senja latar langit Kuala Lumpur dan Selangor"],
  "cta-bg": ["Moving lorry parked outside a warmly lit Malaysian family home at dusk", "Lori pindah rumah di hadapan rumah keluarga Malaysia yang bercahaya pada waktu senja"],
  "gallery-loading-lorry": ["Two movers loading cardboard boxes up a ramp into a white moving lorry outside a Malaysian terrace house", "Dua pembantu memuatkan kotak melalui tanjakan ke dalam lori pindah rumah di kawasan perumahan teres Malaysia"],
  "gallery-packing-boxes": ["Neatly stacked cardboard moving boxes, bubble wrap, and padded moving blankets inside a modern apartment", "Kotak pindah rumah yang disusun kemas bersama pembalut gelembung dan selimut pelindung di dalam apartmen moden"],
  "gallery-wrapping-furniture": ["Two movers carefully wrapping a wooden dining table with quilted moving blankets and stretch wrap", "Dua pembantu membalut meja makan kayu dengan teliti menggunakan selimut pelindung dan pembalut regangan"],
};

const GALLERY_SEED: { asset: string; category: GalleryCat; title: { en: string; ms: string }; caption: { en: string; ms: string } }[] = [
  {
    asset: "gallery-loading-lorry",
    category: "moving",
    title: { en: "Smooth Ramp Loading", ms: "Pemuatan Tanjakan yang Kemas" },
    caption: { en: "Careful box handling from doorstep straight into our moving lorry.", ms: "Pengendalian kotak dengan teliti dari pintu rumah terus ke dalam lori kami." },
  },
  {
    asset: "gallery-packing-boxes",
    category: "packing",
    title: { en: "Organized Packing Prep", ms: "Persediaan Pembungkusan Teratur" },
    caption: { en: "Clean boxes, bubble wrap and padded blankets ready for move day.", ms: "Kotak kemas, pembalut gelembung dan selimut pelindung sedia untuk hari pindah." },
  },
  {
    asset: "gallery-wrapping-furniture",
    category: "packing",
    title: { en: "Protective Furniture Wrapping", ms: "Pembalutan Perabot Berpelindung" },
    caption: { en: "Quilted blankets and stretch wrap keep wooden furniture safeguarded.", ms: "Selimut pelindung dan pembalut regangan membantu melindungi perabot kayu." },
  },
  {
    asset: "hero-desktop",
    category: "vehicles",
    title: { en: "Ready-to-Roll Fleet", ms: "Pilihan Lori Sedia Berkhidmat" },
    caption: { en: "1-ton, 3-ton, 5-ton lorries and enclosed box truck for every move size.", ms: "Lori 1 tan, 3 tan, 5 tan dan lori kotak tertutup untuk pelbagai saiz pemindahan." },
  },
  {
    asset: "vehicle-box",
    category: "office",
    title: { en: "Commercial & Condo Access", ms: "Akses Pejabat & Kondominium" },
    caption: { en: "Enclosed box truck suited for office equipment and apartment moves.", ms: "Lori kotak tertutup sesuai untuk peralatan pejabat dan pindah apartmen." },
  },
  {
    asset: "about-team",
    category: "moving",
    title: { en: "Full Living Room Care", ms: "Penjagaan Lengkap Ruang Tamu" },
    caption: { en: "Helpers assist with sofa protection, lifting and room-to-room handling.", ms: "Pembantu membantu melindungi sofa, mengangkat serta menyusun barang rumah." },
  },
];

export async function seedImages() {
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const existing = await media.list();
  const ids: Record<string, string> = {};

  if (!existing.length) {
    for (const [name, [en, ms]] of Object.entries(A)) {
      const buf = await fs.readFile(path.join("seed-assets", `${name}.webp`));
      const meta = await sharp(buf).metadata();
      const file = crypto.randomBytes(16).toString("hex") + ".webp";
      await fs.writeFile(path.join(UPLOAD_DIR, file), buf, { mode: 0o640 });
      ids[name] = (await media.create({ file, width: meta.width!, height: meta.height!, bytes: buf.length, alt: { en, ms }, createdAt: new Date().toISOString() })).id;
    }
    await setImages({
      heroDesktop: ids["hero-desktop"],
      heroMobile: ids["hero-mobile"],
      about: ids["about-team"],
      vehicles: [ids["vehicle-1t"], ids["vehicle-3t"], ids["vehicle-5t"], ids["vehicle-box"]],
      areas: ids["areas-bg"],
      cta: ids["cta-bg"],
    });
    await setGallery(
      GALLERY_SEED.map((g) => ({
        id: crypto.randomUUID(),
        mediaId: ids[g.asset],
        category: g.category,
        title: g.title,
        caption: g.caption,
      }))
    );
    console.log("Seeded 12 images and 6 gallery entries into the media library.");
  } else {
    console.log("Media already present, skipping images.");
  }
}
