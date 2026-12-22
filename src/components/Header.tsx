"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { PATHS } from "@/lib/site";
import { useSite } from "./SiteContext";
import Icon from "./Icon";

export default function Header() {
  const { lang, c, s, tel, wa } = useSite();
  const [open, setOpen] = useState(false);
  const path = (usePathname() || "/").replace(/(.)\/$/, "$1");
  const pairs: string[][] = [
    [PATHS.home.en, PATHS.home.ms],
    [PATHS.privacy.en, PATHS.privacy.ms],
    [PATHS.thanks.en, PATHS.thanks.ms],
  ];
  const [en, ms] = pairs.find((p) => p.includes(path)) ?? pairs[0];
  const n = c.nav;
  const home = PATHS.home[lang] === "/" ? "" : PATHS.home[lang];
  const links: [string, string][] = [
    [n.home, home || "/"],
    [n.about, `${home}/#about`],
    [n.services, `${home}/#services`],
    [n.vehicles, `${home}/#vehicles`],
    [n.gallery, `${home}/#gallery`],
    [n.areas, `${home}/#areas`],
    [n.contact, `${home}/#contact`],
  ];

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const lk = (l: "en" | "ms", href: string, label: string) => {
    const active = lang === l;
    return (
      <a
        href={href}
        lang={l}
        hrefLang={l}
        aria-current={active ? "true" : undefined}
        className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-full px-2.5 text-xs font-extrabold tracking-wide transition-all duration-200 ease-[cubic-bezier(.22,1,.36,1)] active:scale-95 ${
          active ? "bg-white text-navy shadow-sm" : "text-white/80 hover:bg-white/10 hover:text-white"
        }`}
      >
        {label}
      </a>
    );
  };

  return (
    <>
      <header className="sticky top-0 z-50 bg-navy text-white shadow-md">
        <div className="container-x flex min-h-16 items-center gap-2 sm:gap-3">
          <a
            href={home || "/"}
            className="inline-flex min-h-11 min-w-0 shrink items-center py-1 transition-transform duration-200 ease-out hover:opacity-95 active:scale-[.98]"
            aria-label={s.name}
          >
            <img
              src="/logo-header.webp"
              alt={s.name}
              width={964}
              height={140}
              className="h-auto max-h-9 w-auto max-w-full object-contain object-left sm:h-10 sm:max-h-none md:h-11"
            />
          </a>

          <nav aria-label="Main" className="ml-4 hidden shrink-0 gap-3.5 text-sm font-semibold xl:flex 2xl:ml-6 2xl:gap-5">
            {links.map(([t, h]) => (
              <a
                key={h}
                href={h}
                className="inline-flex min-h-11 min-w-11 items-center justify-center transition-all duration-200 ease-out hover:-translate-y-px hover:text-orange"
              >
                {t}
              </a>
            ))}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <div
              className="inline-flex items-center rounded-full bg-white/10 p-0.5 ring-1 ring-white/15"
              role="group"
              aria-label="Language"
            >
              {lk("en", en, "EN")}
              {lk("ms", ms, "BM")}
            </div>

            <a href={tel} data-track="header" className="btn btn-orange !hidden !min-h-11 !px-3.5 text-sm md:!inline-flex">
              {n.call}
            </a>

            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-nav"
              onClick={() => setOpen((v) => !v)}
              className="relative inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-white/10 text-white ring-1 ring-white/20 transition-all duration-200 ease-[cubic-bezier(.22,1,.36,1)] hover:bg-white/20 active:scale-90 xl:hidden"
            >
              <span className="sr-only">{open ? "Close menu" : "Menu"}</span>
              <span aria-hidden="true" className="flex h-5 w-5 flex-col items-center justify-center gap-[5px]">
                <span
                  className={`block h-[2.25px] w-5 rounded-full bg-current transition-all duration-300 ease-[cubic-bezier(.22,1,.36,1)] ${
                    open ? "translate-y-[7.25px] rotate-45" : ""
                  }`}
                />
                <span
                  className={`block h-[2.25px] self-end rounded-full bg-orange transition-all duration-250 ease-[cubic-bezier(.22,1,.36,1)] ${
                    open ? "w-0 opacity-0" : "w-3.5 opacity-100"
                  }`}
                />
                <span
                  className={`block h-[2.25px] w-5 rounded-full bg-current transition-all duration-300 ease-[cubic-bezier(.22,1,.36,1)] ${
                    open ? "-translate-y-[7.25px] -rotate-45" : ""
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      <div
        aria-hidden="true"
        onClick={() => setOpen(false)}
        className={`fixed inset-x-0 bottom-0 top-16 z-40 bg-navy-dark/55 backdrop-blur-[2px] transition-opacity duration-250 ease-out xl:hidden ${
          open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <nav
        id="mobile-nav"
        aria-label="Mobile"
        aria-hidden={!open}
        className={`fixed inset-x-3 top-[4.5rem] z-50 mx-auto max-w-md origin-top overflow-hidden rounded-2xl bg-white p-2 text-navy shadow-2xl ring-1 ring-black/5 transition-all duration-300 ease-[cubic-bezier(.22,1,.36,1)] xl:hidden ${
          open
            ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
            : "pointer-events-none -translate-y-3 scale-[.97] opacity-0"
        }`}
      >
        <ul className="grid gap-0.5">
          {links.map(([t, h]) => (
            <li key={h}>
              <a
                href={h}
                tabIndex={open ? 0 : -1}
                onClick={() => setOpen(false)}
                className="group flex min-h-12 items-center justify-between rounded-xl px-4 text-base font-bold text-navy transition-all duration-200 hover:bg-slate-100 active:scale-[.99] active:bg-slate-200"
              >
                <span>{t}</span>
                <Icon name="arrow" size={18} className="text-orange transition-transform duration-200 group-hover:translate-x-1" />
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-2 grid grid-cols-2 gap-2 border-t border-slate-100 p-2 pt-3">
          <a
            href={tel}
            tabIndex={open ? 0 : -1}
            data-track="mobile-menu"
            onClick={() => setOpen(false)}
            className="btn btn-orange gap-1.5 !min-h-11 !px-3 text-sm"
          >
            <Icon name="phone" size={16} />
            {c.cta.sticky}
          </a>
          <a
            href={wa()}
            tabIndex={open ? 0 : -1}
            data-track="mobile-menu"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="btn btn-wa gap-1.5 !min-h-11 !px-3 text-sm"
          >
            <Icon name="chat" size={16} />
            {c.cta.stickyWa}
          </a>
        </div>
      </nav>
    </>
  );
}
