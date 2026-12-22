import "../globals.css";
import Shell from "@/components/Shell";
export const dynamic = "force-dynamic";
export default function L({ children }: { children: React.ReactNode }) { return <Shell lang="en">{children}</Shell>; }
