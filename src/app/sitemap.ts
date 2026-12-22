import type { MetadataRoute } from "next";
import { PATHS, SITE } from "@/lib/site";
export default function sitemap(): MetadataRoute.Sitemap {
  return (["home", "privacy"] as const).flatMap((k) => (["en", "ms"] as const).map((l) => ({
    url: SITE.url + PATHS[k][l], lastModified: new Date(),
    alternates: { languages: { en: SITE.url + PATHS[k].en, ms: SITE.url + PATHS[k].ms } },
  })));
}
