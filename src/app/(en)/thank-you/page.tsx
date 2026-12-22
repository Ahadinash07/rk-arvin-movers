import Thanks from "@/components/Thanks";
import { meta } from "@/lib/meta";
import { getPublished } from "@/lib/site-doc";
export const dynamic = "force-dynamic";
export async function generateMetadata() { return meta("thanks", "en", await getPublished()); }
export default function Page() { return <Thanks />; }
