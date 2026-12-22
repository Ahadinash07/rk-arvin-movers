"use client";
import { useEffect, useMemo, useState } from "react";
import type { GalleryCat, GalleryItem, Media } from "@/lib/schemas";
import type { Dict } from "@/lib/content";
import type { Lang } from "@/lib/site";
import Icon from "./Icon";

type Resolved = GalleryItem & { media: Media };

export default function Gallery({
  lang,
  items,
  media,
  copy,
  tel,
  whatsapp,
  callLabel,
  waLabel,
}: {
  lang: Lang;
  items: GalleryItem[];
  media: Media[];
  copy: Dict["gallery"];
  tel: string;
  whatsapp: string;
  callLabel: string;
  waLabel: string;
}) {
  const resolved = useMemo<Resolved[]>(
    () =>
      items
        .map((it) => {
          const m = media.find((x) => x.id === it.mediaId);
          return m ? { ...it, media: m } : null;
        })
        .filter((x): x is Resolved => x !== null),
    [items, media]
  );

  const cats = useMemo<GalleryCat[]>(() => {
    const present = new Set(resolved.map((r) => r.category));
    return (["moving", "packing", "vehicles", "office"] as GalleryCat[]).filter((c) => present.has(c));
  }, [resolved]);

  const [activeCat, setActiveCat] = useState<"all" | GalleryCat>("all");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const visible = useMemo(
    () => (activeCat === "all" ? resolved : resolved.filter((r) => r.category === activeCat)),
    [resolved, activeCat]
  );

  const current = lightboxIdx !== null ? visible[lightboxIdx] : null;

  useEffect(() => {
    if (lightboxIdx === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      else if (e.key === "ArrowRight") setLightboxIdx((i) => (i === null ? null : (i + 1) % visible.length));
      else if (e.key === "ArrowLeft") setLightboxIdx((i) => (i === null ? null : (i - 1 + visible.length) % visible.length));
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxIdx, visible.length]);

  if (!resolved.length) return null;

  const isBento = activeCat === "all" && visible.length >= 5;
  const enquireMsg = (title: string) =>
    lang === "ms"
      ? `Hai RK ARVIN MOVERS, saya melihat galeri "${title}" dan ingin mendapatkan sebut harga percuma.`
      : `Hello RK ARVIN MOVERS, I saw "${title}" in your gallery and would like a free quotation.`;

  return (
    <section id="gallery" className="border-y border-slate-200/70 bg-slate-50 py-10 sm:py-14">
      <div className="container-x">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow">{copy.eyebrow}</p>
            <h2 className="section-title mt-2.5">{copy.h2}</h2>
            <p className="mt-2.5 text-sm leading-relaxed text-gray-600 sm:text-base">{copy.p}</p>
          </div>

          {cats.length > 1 && (
            <div className="min-w-0">
              <div
                role="tablist"
                aria-label={copy.eyebrow}
                className="no-scrollbar flex snap-x gap-2 overflow-x-auto p-0.5 sm:inline-flex sm:gap-1 sm:overflow-visible sm:rounded-2xl sm:bg-white sm:p-1.5 sm:shadow-sm sm:ring-1 sm:ring-slate-200/80"
              >
                {(["all", ...cats] as const).map((cat) => {
                  const active = activeCat === cat;
                  const label = cat === "all" ? copy.all : copy.cats[cat];
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setActiveCat(cat);
                        setLightboxIdx(null);
                      }}
                      className={`min-h-10 shrink-0 snap-start cursor-pointer whitespace-nowrap rounded-full px-4 text-xs font-extrabold tracking-wide transition-all duration-200 ease-[cubic-bezier(.22,1,.36,1)] active:scale-95 sm:rounded-xl sm:px-3.5 sm:text-sm ${
                        active
                          ? "bg-navy text-white shadow-sm ring-1 ring-navy sm:ring-0"
                          : "bg-white text-navy/80 ring-1 ring-slate-200 hover:bg-slate-100 hover:text-navy sm:bg-transparent sm:ring-0"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 min-[520px]:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {visible.map((item, i) => {
            const title = item.title[lang] || item.title.en || item.media.alt[lang];
            const caption = item.caption?.[lang] || item.caption?.en || "";
            const featured = isBento && i === 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxIdx(i)}
                aria-label={`${title} — ${lang === "ms" ? "Lihat gambar penuh" : "View full image"}`}
                className={`group relative cursor-pointer overflow-hidden rounded-2xl bg-navy-dark text-left shadow-md ring-1 ring-slate-200/80 transition-all duration-300 ease-[cubic-bezier(.22,1,.36,1)] hover:-translate-y-1 hover:shadow-xl focus-visible:outline-orange ${
                  featured
                    ? "aspect-[4/3] min-[520px]:col-span-2 lg:col-span-2 lg:row-span-2 lg:aspect-auto lg:h-full lg:min-h-[380px]"
                    : "aspect-[4/3]"
                }`}
              >
                <img
                  src={`/media/${item.media.file}`}
                  alt={item.media.alt[lang] || title}
                  width={item.media.width}
                  height={item.media.height}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-dark/85 via-navy-dark/20 to-transparent opacity-90 transition-opacity duration-300 group-hover:opacity-100" />
                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-navy shadow-sm">
                  {copy.cats[item.category]}
                </span>
                <span
                  aria-hidden="true"
                  className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-navy-dark/65 text-white ring-1 ring-white/25 backdrop-blur transition-all duration-300 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-110 group-hover:bg-orange"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
                  </svg>
                </span>
                <div className="absolute inset-x-0 bottom-0 p-3.5 text-white sm:p-4">
                  <p className={`font-extrabold leading-tight ${featured ? "text-lg sm:text-2xl" : "text-base"}`}>
                    {title}
                  </p>
                  {caption && (
                    <p className={`mt-1 text-white/85 ${featured ? "text-xs sm:text-sm" : "line-clamp-2 text-xs"}`}>
                      {caption}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <p className="mt-3 text-xs text-gray-500">{copy.note}</p>
      </div>

      {/* Fullscreen Lightbox */}
      <div
        role="dialog"
        aria-modal="true"
        aria-hidden={!current}
        aria-label={current ? current.title[lang] || current.title.en : copy.eyebrow}
        onClick={() => setLightboxIdx(null)}
        className={`fixed inset-0 z-[70] flex items-center justify-center bg-navy-dark/92 p-3 backdrop-blur-md transition-opacity duration-250 ease-out sm:p-6 ${
          current ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        {current && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="fade-up relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-navy text-white shadow-2xl ring-1 ring-white/15"
          >
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2.5 sm:px-5">
              <div className="flex items-center gap-2.5">
                <span className="rounded-full bg-[#b84a07] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-white">
                  {copy.cats[current.category]}
                </span>
                <span className="text-xs font-semibold text-white/75">
                  {(lightboxIdx ?? 0) + 1} / {visible.length}
                </span>
              </div>
              <button
                type="button"
                aria-label={lang === "ms" ? "Tutup" : "Close"}
                onClick={() => setLightboxIdx(null)}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 active:scale-90"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="relative flex min-h-0 flex-1 items-center justify-center bg-black/40">
              <img
                src={`/media/${current.media.file}`}
                alt={current.media.alt[lang] || current.title[lang] || current.title.en}
                className="max-h-[62vh] w-full object-contain"
              />
              {visible.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label={lang === "ms" ? "Gambar sebelumnya" : "Previous image"}
                    onClick={() => setLightboxIdx((i) => (i === null ? 0 : (i - 1 + visible.length) % visible.length))}
                    className="absolute left-2 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-navy-dark/75 text-white ring-1 ring-white/25 backdrop-blur transition hover:scale-105 hover:bg-orange active:scale-95 sm:left-3"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m15 18-6-6 6-6" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    aria-label={lang === "ms" ? "Gambar seterusnya" : "Next image"}
                    onClick={() => setLightboxIdx((i) => (i === null ? 0 : (i + 1) % visible.length))}
                    className="absolute right-2 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-navy-dark/75 text-white ring-1 ring-white/25 backdrop-blur transition hover:scale-105 hover:bg-orange active:scale-95 sm:right-3"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m9 18 6-6-6-6" />
                    </svg>
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-col gap-3 border-t border-white/10 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <div>
                <p className="text-base font-extrabold leading-tight sm:text-lg">
                  {current.title[lang] || current.title.en}
                </p>
                {(current.caption?.[lang] || current.caption?.en) && (
                  <p className="mt-1 text-xs text-white/80 sm:text-sm">
                    {current.caption?.[lang] || current.caption?.en}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 gap-2">
                <a
                  href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(enquireMsg(current.title[lang] || current.title.en))}`}
                  data-track="gallery-wa"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-wa gap-1.5 !min-h-11 !px-3.5 text-sm whitespace-nowrap"
                >
                  <Icon name="chat" size={16} />
                  {waLabel}
                </a>
                <a
                  href={tel}
                  data-track="gallery-call"
                  className="btn btn-orange gap-1.5 !min-h-11 !px-3.5 text-sm whitespace-nowrap"
                >
                  <Icon name="phone" size={16} />
                  {callLabel}
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
