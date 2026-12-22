import { ALL, CMS, route } from "@/lib/auth";
import { getStore, saveDraft } from "@/lib/site-doc";
import { siteDocSchema } from "@/lib/schemas";
import { cleanDeep, sameShape } from "@/lib/sanitize";
import { DEFAULT_TEXTS } from "@/lib/content";
import { assertSafeWebhook } from "@/lib/ssrf";
import { media } from "@/lib/db";
import { logAudit } from "@/lib/db";

export const GET = route(CMS, async () => { const s = await getStore(); return Response.json({ draft: s.draft, published: s.published, publishedAt: s.publishedAt, draftAt: s.draftAt, dirty: JSON.stringify(s.draft) !== JSON.stringify(s.published) }); });
export const PUT = route(CMS, async ({ user }, req) => {
  const body = await req.json().catch(() => null);
  const doc = siteDocSchema.parse(cleanDeep(body?.doc));
  if (!sameShape(DEFAULT_TEXTS.en, doc.texts.en) || !sameShape(DEFAULT_TEXTS.ms, doc.texts.ms)) return Response.json({ error: "invalid text structure" }, { status: 400 });
  const ff = doc.settings.formFields; if (ff && (!ff.name.enabled || !ff.name.required || !ff.phone.enabled || !ff.phone.required)) return Response.json({ error: "name and phone are always required" }, { status: 400 });
  const cur = (await getStore()).draft;
  if (user.role !== "admin" && JSON.stringify({ ...cur.settings, images: 0 }) !== JSON.stringify({ ...doc.settings, images: 0 })) return Response.json({ error: "forbidden: settings are admin-only" }, { status: 403 });
  if (doc.settings.webhookUrl) { try { await assertSafeWebhook(doc.settings.webhookUrl); } catch (e) { return Response.json({ error: `webhook: ${(e as Error).message}` }, { status: 400 }); } }
  const ids = new Set((await media.list()).map((m) => m.id));
  const used = [
    doc.settings.images.heroDesktop,
    doc.settings.images.heroMobile,
    doc.settings.images.about,
    doc.settings.images.areas,
    doc.settings.images.cta,
    ...doc.settings.images.vehicles,
    ...(doc.gallery || []).map((g) => g.mediaId),
  ].filter((x): x is string => !!x);
  if (used.some((i) => !ids.has(i))) return Response.json({ error: "unknown media id" }, { status: 400 });
  if (
    new Set(doc.testimonials.map((t) => t.id)).size !== doc.testimonials.length ||
    new Set((doc.gallery || []).map((g) => g.id)).size !== (doc.gallery || []).length ||
    new Set(doc.headlines.map((h) => h.key)).size !== doc.headlines.length
  ) return Response.json({ error: "duplicate ids" }, { status: 400 });
  await saveDraft(doc); await logAudit(user.email, "content.save");
  return Response.json({ ok: true });
});
