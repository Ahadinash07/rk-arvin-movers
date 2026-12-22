"use client";
import { usePathname } from "next/navigation";
import { PATHS } from "@/lib/site";
import { useSite } from "./SiteContext";
export default function Header() {
  const { lang, c, s, tel } = useSite();
  const path = (usePathname() || "/").replace(/(.)\/$/, "$1");
  const pairs: string[][] = [[PATHS.home.en, PATHS.home.ms], [PATHS.privacy.en, PATHS.privacy.ms], [PATHS.thanks.en, PATHS.thanks.ms]];
  const [en, ms] = pairs.find((p) => p.includes(path)) ?? pairs[0];
  const n = c.nav;
  const home = PATHS.home[lang] === "/" ? "" : PATHS.home[lang];
  const links: [string, string][] = [[n.home, home || "/"], [n.about, `${home}/#about`], [n.services, `${home}/#services`], [n.vehicles, `${home}/#vehicles`], [n.areas, `${home}/#areas`], [n.contact, `${home}/#contact`]];
  const lk = (l: "en" | "ms", href: string, label: string) => (
    <a href={href} lang={l} hrefLang={l} aria-current={lang === l ? "true" : undefined} className={`inline-flex min-h-11 min-w-11 items-center justify-center px-1 ${lang === l ? "text-orange" : "text-white/80 hover:text-white"}`}>{label}</a>);
  return (
    <header className="sticky top-0 z-50 bg-navy text-white shadow">
      <div className="container-x flex min-h-16 flex-wrap items-center gap-x-3">
        <a href={home || "/"} className="inline-flex min-h-11 items-center gap-1.5 text-lg font-extrabold tracking-tight sm:text-xl">{s.name.replace(/ MOVERS$/, "")}{" "}<span className="text-orange">MOVERS</span></a>
        <nav aria-label="Main" className="ml-6 hidden gap-5 text-sm font-semibold xl:flex">
          {links.map(([t, h]) => <a key={h} href={h} className="inline-flex min-h-11 min-w-11 items-center justify-center hover:text-orange">{t}</a>)}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <div className="flex items-center text-xs font-bold" role="group" aria-label="Language">{lk("en", en, "EN")}<span aria-hidden="true" className="text-white/40">|</span>{lk("ms", ms, "BM")}</div>
          <a href={tel} data-track="header" className="btn btn-orange !hidden !min-h-11 !px-3 text-sm md:!inline-flex">{n.call}</a>
          <details className="relative xl:hidden">
            <summary className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-lg border border-white/30 text-xl" aria-label="Menu">☰</summary>
            <nav aria-label="Mobile" className="absolute right-0 mt-2 w-56 rounded-xl bg-white p-2 text-navy shadow-xl">
              {links.map(([t, h]) => <a key={h} href={h} className="block rounded-lg px-3 py-3 font-semibold hover:bg-gray-100">{t}</a>)}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
