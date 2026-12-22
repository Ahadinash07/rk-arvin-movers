import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sessionFromCookie } from "@/lib/auth";
import { getStore } from "@/lib/site-doc";
import { media } from "@/lib/db";
import Landing from "@/components/Landing";
import { publicSettings } from "@/lib/public";
import { SiteProvider } from "@/components/SiteContext";
import type { Dict } from "@/lib/content";
export default async function Preview({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const c = await sessionFromCookie((await cookies()).toString());
  if (!c || c.user.role === "sales") redirect("/admin/login");
  const lang = (await searchParams).lang === "ms" ? "ms" : "en";
  const { draft } = await getStore();
  return (
    <SiteProvider value={{ lang, c: draft.texts[lang] as Dict, s: publicSettings(draft.settings) }}>
      <div className="bg-white"><Landing lang={lang} doc={draft} media={await media.list()} /></div>
    </SiteProvider>
  );
}
