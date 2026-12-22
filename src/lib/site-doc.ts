import { cache } from "react";
import { DEFAULT_TEXTS } from "./content";
import { DEFAULT_WA_MSG } from "./site";
import { JsonFile } from "./storage/json";
import { SECTION_IDS, siteDocSchema, type SiteDoc } from "./schemas";
import { versions } from "./db";
import { fillMissing } from "./sanitize";

export function defaultDoc(): SiteDoc {
  const t = process.env;
  return {
    settings: {
      name: "RK ARVIN MOVERS", legalName: "RK ARVIN MARKETING",
      address: "A-4-20, PSN PUTRA PERMAI SELESA, BANDAR PUTRA PERMAI, SELANGOR, MALAYSIA.",
      phone: "+60122633148", whatsapp: "60122633148", waMsg: DEFAULT_WA_MSG, webhookUrl: "", alertEmail: "",
      tracking: { gtm: t.NEXT_PUBLIC_GTM_ID || "", ga4: t.NEXT_PUBLIC_GA4_ID || "", adsId: "", adsLabel: "", metaPixel: "", gsc: t.NEXT_PUBLIC_GSC_VERIFICATION || "", turnstileSiteKey: "" },
      images: { heroDesktop: "", heroMobile: "", vehicles: ["", "", "", ""] },
    },
    sections: SECTION_IDS.map((id) => ({ id, visible: true })), // with no reviews yet the section shows a "share your experience" card, never invented reviews
    texts: structuredClone(DEFAULT_TEXTS),
    testimonials: [], gallery: [], headlines: [],
  };
}
type Store = { draft: SiteDoc; published: SiteDoc; publishedAt: string; draftAt: string };
const store = new JsonFile<Store>("site", () => { const d = defaultDoc(); const n = new Date().toISOString(); return { draft: d, published: d, publishedAt: n, draftAt: n }; });
const migrate = (d: SiteDoc): SiteDoc => {
  const sections = [...(d.sections || [])];
  for (const id of SECTION_IDS) {
    if (!sections.some((s) => s.id === id)) {
      const vi = sections.findIndex((s) => s.id === "vehicles");
      if (id === "gallery" && vi >= 0) sections.splice(vi + 1, 0, { id, visible: true });
      else sections.push({ id, visible: true });
    }
  }
  return {
    ...d,
    sections,
    gallery: Array.isArray(d.gallery) ? d.gallery : [],
    texts: { en: fillMissing(DEFAULT_TEXTS.en, d.texts.en), ms: fillMissing(DEFAULT_TEXTS.ms, d.texts.ms) },
  };
};
export const getStore = async () => { const s = await store.read(); return { ...s, draft: migrate(s.draft), published: migrate(s.published) }; };
export const getPublished = cache(async () => (await getStore()).published);
export async function saveDraft(doc: SiteDoc) { const v = siteDocSchema.parse(doc); await store.mutate((s) => { s.draft = v; s.draftAt = new Date().toISOString(); }); }
export async function publish(by: string) {
  return store.mutate(async (s) => {
    s.published = s.draft; s.publishedAt = new Date().toISOString();
    await versions.create({ at: s.publishedAt, by, doc: s.draft });
    const all = await versions.list(); // keep the latest 50 snapshots
    for (const v of all.slice(0, Math.max(0, all.length - 50))) await versions.remove(v.id);
  });
}
export async function restore(id: string) {
  const v = await versions.get(id); if (!v) return false;
  await store.mutate((s) => { s.draft = v.doc; s.draftAt = new Date().toISOString(); }); return true;
}
/** Used by the seed script: sets the default image slots on both draft and published documents. */
export async function setImages(images: SiteDoc["settings"]["images"]) { await store.mutate((s) => { s.draft.settings.images = images; s.published.settings.images = images; }); }
/** Used by the seed script: sets gallery items on both draft and published documents if empty. */
export async function setGallery(items: SiteDoc["gallery"]) {
  await store.mutate((s) => {
    s.draft = migrate(s.draft);
    s.published = migrate(s.published);
    if (!s.draft.gallery.length) s.draft.gallery = items;
    if (!s.published.gallery.length) s.published.gallery = items;
  });
}
