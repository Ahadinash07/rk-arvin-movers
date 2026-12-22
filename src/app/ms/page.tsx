import Landing from "@/components/Landing";
import { meta } from "@/lib/meta";
import { getPublished } from "@/lib/site-doc";
import { media } from "@/lib/db";
export const dynamic = "force-dynamic";
type P = { searchParams: Promise<{ h?: string }> };
const ok = (h?: string, doc?: { headlines: { key: string }[] }) => !!h && !!doc?.headlines.some((x) => x.key === h);
export async function generateMetadata({ searchParams }: P) { const doc = await getPublished(); const { h } = await searchParams; return meta("home", "ms", doc, ok(h, doc)); }
export default async function Page({ searchParams }: P) { const doc = await getPublished(); const { h } = await searchParams; return <Landing lang="ms" doc={doc} media={await media.list()} headline={ok(h, doc) ? h : undefined} />; }
