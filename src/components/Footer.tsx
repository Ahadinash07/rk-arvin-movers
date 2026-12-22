"use client";
import { PATHS } from "@/lib/site";
import { useSite } from "./SiteContext";
export default function Footer() {
  const { lang, c, s, tel, wa } = useSite();
  const f = c.footer, n = c.nav;
  const home = PATHS.home[lang] === "/" ? "" : PATHS.home[lang];
  return (
    <footer className="bg-navy-dark pb-24 pt-10 text-white/90 md:pb-10">
      <div className="container-x grid gap-8 md:grid-cols-3">
        <div>
          <p className="text-xl font-extrabold">{s.name.replace(/ MOVERS$/, "")}{" "}<span className="text-orange">MOVERS</span></p>
          <p className="mt-1 font-semibold text-orange">{f.tag}</p>
          <p className="mt-2 text-sm">{f.services}</p>
        </div>
        <address className="text-sm not-italic leading-relaxed">
          <p>{s.address}</p>
          <p className="mt-2">{f.call}: <a className="inline-flex min-h-11 items-center font-bold underline" href={tel} data-track="footer">{s.phone}</a></p>
          <p>{f.wa}: <a className="inline-flex min-h-11 items-center font-bold underline" href={wa()} data-track="footer">{s.phone}</a></p>
        </address>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-4 text-sm">
          {[[n.home, home || "/"], [n.about, `${home}/#about`], [n.services, `${home}/#services`], [n.vehicles, `${home}/#vehicles`], [n.areas, `${home}/#areas`], [n.contact, `${home}/#contact`], [f.privacy, PATHS.privacy[lang]]].map(([t, h]) =>
            <a key={h} href={h} className="inline-flex min-h-11 items-center hover:text-orange">{t}</a>)}
          <span className="inline-flex min-h-11 items-center gap-1 font-bold"><a href={PATHS.home.en} hrefLang="en" className="inline-flex min-h-11 min-w-11 items-center justify-center px-1">EN</a> | <a href={PATHS.home.ms} hrefLang="ms" className="inline-flex min-h-11 min-w-11 items-center justify-center px-1">BM</a></span>
        </nav>
      </div>
      <p className="container-x mt-8 border-t border-white/20 pt-4 text-xs">© {new Date().getFullYear()} {s.name}. {f.reg}: {s.legalName}. {f.rights}</p>
    </footer>
  );
}
