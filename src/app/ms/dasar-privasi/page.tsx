import Privacy from "@/components/Privacy";
import { meta } from "@/lib/meta";
import { getPublished } from "@/lib/site-doc";
import type { Dict } from "@/lib/content";
export const dynamic = "force-dynamic";
export async function generateMetadata() { return meta("privacy", "ms", await getPublished()); }
export default async function Page() { const doc = await getPublished(); return <Privacy c={doc.texts.ms as Dict} />; }
