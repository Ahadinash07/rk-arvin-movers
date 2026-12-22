import crypto from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { ALL, CMS, route } from "@/lib/auth";
import { media, logAudit } from "@/lib/db";
import { toWebp } from "@/lib/image";
import { UPLOAD_DIR } from "@/lib/storage/json";
import { clean } from "@/lib/sanitize";
const MAX_IN = 8 * 1024 * 1024;
export const GET = route(ALL, async () => Response.json(await media.list()));
export const POST = route(CMS, async ({ user }, req) => {
  const fd = await req.formData();
  const f = fd.get("file");
  if (!(f instanceof File)) return Response.json({ error: "no file" }, { status: 400 });
  if (f.size > MAX_IN || f.size === 0) return Response.json({ error: "file too large (max 8MB)" }, { status: 400 });
  let out; try { out = await toWebp(Buffer.from(await f.arrayBuffer())); } catch (e) { return Response.json({ error: (e as Error).message }, { status: 400 }); }
  const name = crypto.randomBytes(16).toString("hex") + ".webp"; // random server-chosen name; client filename is never used
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, name), out.data, { mode: 0o640 });
  const alt = clean(String(fd.get("alt") || "")).slice(0, 200);
  const m = await media.create({ file: name, width: out.width, height: out.height, bytes: out.data.length, alt: { en: alt, ms: alt }, createdAt: new Date().toISOString() });
  await logAudit(user.email, "media.upload"); return Response.json(m);
});
