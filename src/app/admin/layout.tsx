import "../globals.css";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Admin | RK ARVIN MOVERS", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" suppressHydrationWarning><head><meta name="viewport" content="width=device-width, initial-scale=1" /></head><body className="bg-gray-100 font-sans text-gray-900 antialiased">{children}</body></html>;
}
