import { promises as fs } from "fs";
import path from "path";
import { CMS, route } from "@/lib/auth";
import { media, logAudit } from "@/lib/db";
import { getStore } from "@/lib/site-doc";
import { clean } from "@/lib/sanitize";
import { UPLOAD_DIR } from "@/lib/storage/json";
type P = { id: string };
export const PATCH = route<P>(CMS, async ({ user }, req, { id }) => {
  const b = await req.json().catch(() => ({}));
  const m = await media.update(id, { alt: { en: clean(String(b.en ?? "")).slice(0, 200), ms: clean(String(b.ms ?? "")).slice(0, 200) } });
  return m ? Response.json(m) : Response.json({ error: "not found" }, { status: 404 });
});
export const DELETE = route<P>(CMS, async ({ user }, _req, { id }) => {
  const m = await media.get(id); if (!m) return Response.json({ error: "not found" }, { status: 404 });
  const s = await getStore();
  const inUse = [s.draft, s.published].some((d) => [
    d.settings.images.heroDesktop,
    d.settings.images.heroMobile,
    d.settings.images.about,
    d.settings.images.areas,
    d.settings.images.cta,
    ...d.settings.images.vehicles,
    ...(d.gallery || []).map((g) => g.mediaId),
  ].includes(id));
  if (inUse) return Response.json({ error: "image is in use" }, { status: 409 });
  await media.remove(id); await fs.rm(path.join(UPLOAD_DIR, m.file), { force: true }); await logAudit(user.email, "media.delete");
  return Response.json({ ok: true });
});
