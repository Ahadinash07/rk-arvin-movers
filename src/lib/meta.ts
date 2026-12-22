import type { Metadata } from "next";
import type { Dict } from "./content";
import { PATHS, SITE, type Lang } from "./site";
import type { SiteDoc } from "./schemas";
export function meta(kind: "home" | "privacy" | "thanks", lang: Lang, doc: SiteDoc, variant = false): Metadata {
  const c = doc.texts[lang] as Dict;
  const title = kind === "home" ? c.title : kind === "privacy" ? c.privacy.title : c.thanks.title;
  const description = kind === "home" ? c.desc : kind === "privacy" ? c.privacy.desc : c.thanks.p;
  const url = (l: Lang) => SITE.url + PATHS[kind][l];
  return {
    metadataBase: new URL(SITE.url), title, description,
    alternates: kind === "thanks" ? undefined : { canonical: url(lang), languages: { en: url("en"), ms: url("ms"), "x-default": url("en") } },
    robots: kind === "thanks" || variant ? { index: false, follow: kind !== "thanks" } : undefined, // thank-you and headline-variant URLs are noindex
    openGraph: { title, description, url: url(lang), siteName: doc.settings.name, locale: lang === "ms" ? "ms_MY" : "en_MY", type: "website" },
  };
}
