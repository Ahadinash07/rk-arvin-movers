"use client";
import { useEffect } from "react";
import { capture, pushEvent } from "@/lib/track";
export default function Tracker() {
  useEffect(() => {
    capture();
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest("a");
      if (!a) return;
      const href = a.getAttribute("href") || "";
      const label = a.getAttribute("data-track") || "general";
      if (href.startsWith("tel:")) pushEvent("phone_click", { label });
      else if (href.includes("wa.me")) pushEvent("whatsapp_click", { label });
    };
    const seen = new Set<number>();
    const onScroll = () => {
      const h = document.documentElement;
      const pct = (h.scrollTop + innerHeight) / h.scrollHeight * 100;
      for (const t of [25, 50, 75, 90]) if (pct >= t && !seen.has(t)) { seen.add(t); pushEvent("scroll_depth", { percent: t }); }
    };
    document.addEventListener("click", onClick);
    addEventListener("scroll", onScroll, { passive: true });
    return () => { document.removeEventListener("click", onClick); removeEventListener("scroll", onScroll); };
  }, []);
  return null;
}
