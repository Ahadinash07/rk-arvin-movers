"use client";
import { PATHS } from "@/lib/site";
import { useSite } from "./SiteContext";
export default function Footer() {
  const { lang, c, s, tel, wa } = useSite();
  const f = c.footer, n = c.nav;
  const home = PATHS.home[lang] === "/" ? "" : PATHS.home[lang];
  return (
    <footer className="bg-navy-dark pb-24 pt-8 text-white/90 md:pb-8">
      <div className="container-x grid gap-6 md:grid-cols-3">
        <div>
          <a href={home || "/"} className="inline-block" aria-label={s.name}>
            <img src="/logo-footer.webp" alt={s.name} width={576} height={341} className="h-auto w-48 sm:w-56" />
          </a>
          <p className="mt-3 text-sm">{f.services}</p>
        </div>
        <address className="text-sm not-italic leading-relaxed">
          <p>{s.address}</p>
          <p className="mt-2">{f.call}: <a className="inline-flex min-h-11 items-center font-bold underline" href={tel} data-track="footer">{s.phone}</a></p>
          <p>{f.wa}: <a className="inline-flex min-h-11 items-center font-bold underline" href={wa()} data-track="footer">{s.phone}</a></p>
        </address>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-4 text-sm">
          {[[n.home, home || "/"], [n.about, `${home}/#about`], [n.services, `${home}/#services`], [n.vehicles, `${home}/#vehicles`], [n.gallery, `${home}/#gallery`], [n.areas, `${home}/#areas`], [n.contact, `${home}/#contact`], [f.privacy, PATHS.privacy[lang]]].map(([t, h]) =>
            <a key={h} href={h} className="inline-flex min-h-11 items-center hover:text-orange">{t}</a>)}
          <span className="inline-flex min-h-11 items-center gap-1 font-bold"><a href={PATHS.home.en} hrefLang="en" className="inline-flex min-h-11 min-w-11 items-center justify-center px-1">EN</a> | <a href={PATHS.home.ms} hrefLang="ms" className="inline-flex min-h-11 min-w-11 items-center justify-center px-1">BM</a></span>
        </nav>
      </div>
      <p className="container-x mt-6 border-t border-white/20 pt-3 text-xs">© {new Date().getFullYear()} {s.name}. {f.reg}: {s.legalName}. {f.rights}</p>
    </footer>
  );
}
