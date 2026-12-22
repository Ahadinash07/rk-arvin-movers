import Image, { getImageProps } from "next/image";
import Lorry from "./Lorry";
import Icon from "./Icon";
import QuoteForm from "./QuoteForm";
import FaqAccordion from "./FaqAccordion";
import Gallery from "./Gallery";
import { VEHICLE_KEYS, type Dict } from "@/lib/content";
import { SITE, links, type Lang } from "@/lib/site";
import type { Media, SiteDoc } from "@/lib/schemas";

const lorryLabels = ["1T", "3T", "5T", "BOX"];
const serviceIcons = ["house", "building", "office", "sofa", "truck", "box"];
const chipIcons = ["truck", "box", "users", "tag"];

export default function Landing({ lang, doc, media, headline }: { lang: Lang; doc: SiteDoc; media: Media[]; headline?: string }) {
  const c = doc.texts[lang] as Dict, s = doc.settings, L = links(s, lang);
  const byId = (id?: string) => (id ? media.find((m) => m.id === id) : undefined);
  const approved = headline ? doc.headlines.find((h) => h.key === headline) : undefined;
  const h1 = approved ? approved[lang] : c.hero.h1;
  const CallBtn = ({ loc, cls = "" }: { loc: string; cls?: string }) => <a href={L.tel} data-track={loc} className={`btn btn-orange gap-2 text-base shadow-lg shadow-orange-900/30 sm:text-lg ${cls}`}><Icon name="phone" size={20} />{c.cta.call}</a>;
  const WaBtn = ({ loc, cls = "" }: { loc: string; cls?: string }) => <a href={L.wa()} data-track={loc} target="_blank" rel="noopener noreferrer" className={`btn btn-wa gap-2 ${cls}`}><Icon name="chat" size={20} />{c.cta.wa}</a>;
  const enquire = (what: string) => lang === "ms" ? `Hai ${s.name}, saya berminat dengan ${what}. Sila hubungi saya untuk sebut harga percuma.` : `Hello ${s.name}, I am interested in ${what}. Please contact me for a free quotation.`;
  const base = SITE.url + (lang === "ms" ? "/ms" : "");
  const ld = [
    { "@context": "https://schema.org", "@type": ["LocalBusiness", "MovingCompany"], name: s.name, legalName: s.legalName, url: base, telephone: s.phone,
      address: { "@type": "PostalAddress", streetAddress: s.address, addressRegion: "Selangor", addressCountry: "MY" }, areaServed: c.areas.list.map((name) => ({ "@type": "Place", name })), slogan: c.footer.tag },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: c.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: c.nav.home, item: base }] },
  ];
  const facts: [string, string][] = lang === "ms"
    ? [["3", "Saiz lori: 1, 3 & 5 tan"], ["4", "Pilihan kenderaan"], ["5", "Langkah mudah"], ["Percuma", "Sebut harga segera"]]
    : [["3", "Lorry sizes: 1, 3 & 5 ton"], ["4", "Vehicle options"], ["5", "Simple steps"], ["Free", "Instant quote"]];
  const reviewsMsg = lang === "ms" ? `Hai ${s.name}, saya ingin berkongsi pengalaman pindah saya.` : `Hello ${s.name}, I would like to share feedback about my move.`;
  const hd = byId(s.images.heroDesktop), hm = byId(s.images.heroMobile);
  const heroPic = hd && hm ? (() => {
    const d = getImageProps({ alt: hd.alt[lang], unoptimized: true, priority: true, src: `/media/${hd.file}`, width: hd.width, height: hd.height, sizes: "100vw" });
    const m = getImageProps({ alt: hm.alt[lang], unoptimized: true, priority: true, src: `/media/${hm.file}`, width: hm.width, height: hm.height, sizes: "100vw" });
    return (<picture className="block h-full w-full"><source media="(min-width: 1024px)" srcSet={d.props.srcSet ?? d.props.src} width={hd.width} height={hd.height} /><img {...m.props} alt={hm.alt[lang]} className="h-full w-full object-cover object-[center_72%] lg:object-[75%_bottom]" /></picture>);
  })() : null;
  const bg = (id?: string, cls = "opacity-50") => { const m = byId(id); return m ? <Image src={`/media/${m.file}`} alt="" width={m.width} height={m.height} sizes="100vw" unoptimized className={`absolute inset-0 h-full w-full object-cover ${cls}`} /> : null; };

  const blocks: Record<string, React.ReactNode> = {
    hero: (<>
      <section className="relative isolate overflow-hidden bg-navy-dark text-white">
        {heroPic && (
          <div className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[520px] sm:h-[560px] lg:inset-0 lg:h-auto">
            {heroPic}
            <div className="absolute inset-0 bg-gradient-to-b from-navy-dark/70 via-navy-dark/65 to-navy-dark lg:bg-gradient-to-r lg:from-navy-dark lg:via-navy-dark/80 lg:to-navy-dark/20" />
            <div className="hidden lg:block absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-navy-dark/70 to-transparent" />
          </div>
        )}
        <div className="container-x relative z-10 grid items-start gap-5 pb-8 pt-6 sm:pt-8 lg:grid-cols-[1.15fr_.85fr] lg:gap-8 lg:pb-12 lg:pt-10">
          <div className="lg:pt-2">
            <p className="fade-up inline-flex items-center gap-2 rounded-full bg-navy-dark/45 px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-[.14em] text-[#ffd2b0] ring-1 ring-white/25 backdrop-blur-sm"><span className="h-2 w-2 rounded-full bg-[#4ade80]" />{c.tagline}</p>
            <h1 className="fade-up d1 mt-3.5 text-[1.9rem] font-black leading-[1.08] tracking-tight drop-shadow-sm sm:text-5xl lg:text-[3.3rem]">{h1}</h1>
            <p className="fade-up d2 mt-3 max-w-xl text-sm leading-relaxed text-white/95 sm:text-lg">{c.hero.p1}</p>
            <ul className="fade-up d2 mt-4 grid max-w-xl grid-cols-2 gap-2">
              {(c.hero.chips ?? []).map((t, i) => (
                <li key={t} className="flex items-center gap-2 rounded-xl bg-navy-dark/60 p-2 ring-1 ring-white/20 backdrop-blur-sm sm:gap-2.5 sm:p-2.5">
                  <span className="icon-badge !h-8 !w-8 shrink-0 !rounded-lg sm:!h-9 sm:!w-9"><Icon name={chipIcons[i % 4]} size={16} /></span>
                  <span className="text-xs font-bold leading-snug sm:text-sm">{t}</span>
                </li>
              ))}
            </ul>
            <div className="fade-up d3 mt-5 hidden flex-wrap items-center gap-3 sm:flex"><WaBtn loc="hero" /><a href={L.tel} data-track="hero-number" className="inline-flex min-h-11 items-center gap-2 text-lg font-extrabold"><span className="pulse inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#b84a07]"><Icon name="phone" size={18} /></span>{s.phone.replace(/^\+60(\d{2})(\d{3})(\d{4})$/, "+60 $1-$2 $3")}</a></div>
          </div>
          <div id="contact" className="scroll-mt-24 rounded-2xl bg-white p-4 text-navy shadow-2xl shadow-black/40 ring-1 ring-white/20 sm:p-5">
            <p className="eyebrow">{c.hero.cardTitle ? "" : ""}{lang === "ms" ? "Percuma · Tanpa komitmen" : "Free · No obligation"}</p>
            <h2 className="mt-1.5 text-2xl font-black leading-tight sm:text-[1.7rem]">{c.form.h2}</h2><p className="mb-3.5 mt-1 text-sm text-gray-600">{c.form.intro}</p>
            <QuoteForm headline={approved?.key} compact />
          </div>
        </div>
      </section></>),
    about: (
      <section id="about" className="container-x py-10 sm:py-14">
        <div className="grid items-center gap-7 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl bg-navy-dark shadow-xl shadow-navy/15 ring-1 ring-slate-200">
              {(() => {
                const im = byId(s.images.about);
                return im ? (
                  <Image
                    src={`/media/${im.file}`}
                    alt={im.alt[lang]}
                    width={im.width}
                    height={im.height}
                    sizes="(min-width:1024px) 50vw, 100vw"
                    unoptimized
                    className="aspect-[4/3] h-auto w-full object-cover"
                  />
                ) : null;
              })()}
              <div className="border-t border-white/10 p-3 sm:p-4" style={{ background: "linear-gradient(135deg,#0b2545,#102f5c)" }}>
                <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-2">
                  {facts.map(([n, l]) => (
                    <div key={l} className="rounded-xl bg-white/10 px-2.5 py-2.5 text-center ring-1 ring-white/10 backdrop-blur-sm">
                      <dt className="text-xl font-black leading-none text-[#ffb27a] sm:text-2xl">{n}</dt>
                      <dd className="mt-1 text-[11px] font-bold leading-tight text-white/90">{l}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <p className="eyebrow">{c.nav.about}</p>
            <h2 className="section-title mt-2.5">{c.about.h2}</h2>
            <p className="mt-3 text-base leading-relaxed text-gray-700 sm:text-lg">{c.about.p1}</p>
            <p className="mt-2 text-sm leading-relaxed text-gray-600 sm:text-base">{c.about.p2}</p>

            <p className="mt-5 text-xs font-extrabold uppercase tracking-[.14em] text-navy">{c.about.why}</p>
            <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
              {c.about.list.map((t) => (
                <li key={t} className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3 py-2.5 text-sm font-semibold leading-snug text-navy transition-all duration-250 ease-[cubic-bezier(.22,1,.36,1)] hover:-translate-y-0.5 hover:border-orange/40 hover:bg-white hover:shadow-sm">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#127a37] text-white shadow-sm">
                    <Icon name="check" size={13} />
                  </span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <CallBtn loc="about" cls="w-full sm:w-auto" />
              <WaBtn loc="about-wa" cls="w-full sm:w-auto" />
            </div>
          </div>
        </div>
      </section>),
    services: (
      <section id="services" className="bg-gradient-to-b from-slate-50 to-white py-10 sm:py-14"><div className="container-x">
        <p className="eyebrow">{c.nav.services}</p><h2 className="section-title mt-2.5 max-w-3xl">{c.services.h2}</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {c.services.items.map(([t, d], i) => (
            <article key={t} className="card flex flex-col p-4 sm:p-5"><span className="icon-badge"><Icon name={serviceIcons[i % 6]} size={24} /></span>
              <h3 className="mt-3.5 text-xl font-extrabold text-navy">{t}</h3><p className="mt-1.5 flex-1 leading-relaxed text-gray-700">{d}</p>
              <a href={L.wa(enquire(t))} data-track={`service:${t}`} target="_blank" rel="noopener noreferrer" className="link-arrow mt-3">{c.cta.enquire}<Icon name="arrow" size={18} /></a></article>))}
        </div></div></section>),
    vehicles: (
      <section id="vehicles" className="container-x py-10 sm:py-14">
        <p className="eyebrow">{c.nav.vehicles}</p><h2 className="section-title mt-2.5 max-w-3xl">{c.vehicles.h2}</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {c.vehicles.items.map(([t, d], i) => { const im = byId(s.images.vehicles[i]); return (
            <article key={t} className="card flex flex-col overflow-hidden">
              <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                {im ? <Image src={`/media/${im.file}`} alt={im.alt[lang]} width={im.width} height={im.height} sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw" unoptimized className="h-full w-full object-cover transition-transform duration-500 hover:scale-105" /> : <Lorry label={lorryLabels[i]} box={i === 3} className="h-full w-full" />}
                <span className="absolute left-3 top-3 rounded-full bg-[#b84a07] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-white shadow">{c.form.lorries[i]}</span></div>
              <div className="flex flex-1 flex-col p-4"><h3 className="text-lg font-extrabold text-navy">{t}</h3><p className="mt-1.5 flex-1 text-sm leading-relaxed text-gray-700">{d}</p>
                <a href={L.wa(enquire(t))} data-track={`vehicle:${VEHICLE_KEYS[i]}`} target="_blank" rel="noopener noreferrer" className="btn btn-orange mt-4 w-full">{c.cta.quote}</a></div></article>); })}
        </div>
        <p className="mt-3 text-xs text-gray-500">{c.vehicles.note}</p>
      </section>),
    gallery: (
      <Gallery
        lang={lang}
        items={doc.gallery || []}
        media={media}
        copy={c.gallery}
        tel={L.tel}
        whatsapp={s.whatsapp}
        callLabel={c.cta.sticky}
        waLabel={c.cta.stickyWa}
      />),
    areas: (
      <section id="areas" className="relative isolate overflow-hidden bg-navy-dark py-10 text-white sm:py-14">{bg(s.images.areas)}<div className="absolute inset-0 bg-gradient-to-b from-navy-dark/80 via-navy-dark/60 to-navy-dark/90" />
        <div className="container-x relative"><p className="eyebrow eyebrow-light">{c.nav.areas}</p><h2 className="section-title mt-2.5 max-w-3xl !text-white">{c.areas.h2}</h2><p className="mt-3 max-w-3xl text-lg text-white/90">{c.areas.p}</p>
          <ul className="mt-5 flex flex-wrap gap-2.5">{c.areas.list.map((a) => <li key={a} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-2 text-sm font-bold ring-1 ring-white/20 backdrop-blur transition-all duration-200 ease-[cubic-bezier(.22,1,.36,1)] hover:-translate-y-0.5 hover:bg-white/20 hover:ring-white/35"><Icon name="pin" size={16} className="text-[#ffb27a]" />{a}</li>)}</ul>
          <a href={L.wa(enquire(lang === "ms" ? "semak kekosongan pemindahan" : "checking moving availability"))} data-track="areas" target="_blank" rel="noopener noreferrer" className="btn btn-orange mt-6">{c.cta.avail}</a></div></section>),
    steps: (
      <section className="container-x py-10 sm:py-14"><p className="eyebrow">{c.steps.label}</p><h2 className="section-title mt-2.5 max-w-3xl">{c.steps.h2}</h2>
        <ol className="relative mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-5 lg:gap-3">
          <div aria-hidden="true" className="absolute left-[10%] right-[10%] top-7 hidden h-0.5 bg-gradient-to-r from-orange/20 via-orange to-orange/20 lg:block" />
          {c.steps.items.map(([t, d], i) => (
            <li key={t} className="relative text-center lg:px-1.5"><span className="relative z-10 mx-auto inline-flex h-13 w-13 items-center justify-center rounded-full bg-gradient-to-br from-[#f26b0f] to-[#c2410c] text-xl font-black text-white shadow-lg shadow-orange-900/30 ring-4 ring-white">{i + 1}</span>
              <h3 className="mt-3 text-lg font-extrabold text-navy"><span className="sr-only">{c.steps.label} {i + 1} – </span>{t}</h3><p className="mt-1.5 text-sm leading-relaxed text-gray-700">{d}</p></li>))}
        </ol></section>),
    testimonials: (
      <section className="bg-slate-50 py-10 sm:py-14"><div className="container-x"><p className="eyebrow">{lang === "ms" ? "Ulasan" : "Reviews"}</p><h2 className="section-title mt-2.5">{c.testimonials.h2}</h2>
        {doc.testimonials.length ? (
          <div className="-mx-4 mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">{doc.testimonials.map((t) => (
            <figure key={t.id} className="card w-[85%] shrink-0 snap-center p-5 md:w-auto"><div className="text-xl tracking-widest text-[#f26b0f]" aria-hidden="true">★★★★★</div>
              <blockquote className="mt-2.5 leading-relaxed text-gray-700">“{t[lang] || t.en}”</blockquote>
              <figcaption className="mt-4 flex items-center gap-3"><span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-navy font-black text-white">{t.name.slice(0, 1).toUpperCase()}</span><span className="text-sm font-extrabold text-navy">{t.name}{t.location && <span className="block font-medium text-gray-600">{t.location}</span>}</span></figcaption></figure>))}</div>
        ) : (
          <div className="card mt-6 flex flex-col items-center gap-3 p-6 text-center sm:p-7"><span className="icon-badge"><Icon name="chat" size={24} /></span>
            <p className="max-w-xl text-lg text-gray-700">{lang === "ms" ? "Sudah pernah berpindah bersama kami? Kongsikan pengalaman anda melalui WhatsApp." : "Moved with us before? Share your experience with us on WhatsApp."}</p>
            <a href={L.wa(reviewsMsg)} data-track="reviews" target="_blank" rel="noopener noreferrer" className="btn btn-wa gap-2"><Icon name="chat" size={20} />{c.cta.wa}</a></div>)}
      </div></section>),
    contact: (
      <section className="bg-gradient-to-b from-slate-50 to-slate-100 py-10 sm:py-12"><div className="container-x">
        <div className="grid gap-4 lg:grid-cols-3">
          {[["phone", c.cta.call, s.phone.replace(/^\+60(\d{2})(\d{3})(\d{4})$/, "+60 $1-$2 $3"), L.tel, "contact-call"], ["chat", "WhatsApp", c.cta.wa, L.wa(), "contact-wa"], ["pin", lang === "ms" ? "Alamat" : "Address", s.address, "", ""]].map(([ic, t, v, href, tr]) => {
            const inner = (<><span className="icon-badge shrink-0"><Icon name={ic} size={24} /></span><span><span className="block text-sm font-extrabold uppercase tracking-wider text-[#b84a07]">{t}</span><span className="mt-0.5 block text-base font-extrabold text-navy sm:text-lg">{v}</span></span></>);
            return href ? <a key={t} href={href} data-track={tr} {...(tr === "contact-wa" ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="card flex min-h-20 items-center gap-3.5 p-4 sm:p-5">{inner}</a> : <div key={t} className="card flex min-h-20 items-center gap-3.5 p-4 sm:p-5">{inner}</div>;
          })}
        </div></div></section>),
    faq: (
      <section id="faq" className="border-y border-slate-200/70 bg-slate-50 py-10 sm:py-14">
        <div className="container-x grid gap-7 lg:grid-cols-[.4fr_.6fr] lg:items-start lg:gap-10">
          <div className="lg:sticky lg:top-24">
            <p className="eyebrow">FAQ</p>
            <h2 className="section-title mt-2.5">{c.faqH}</h2>
            <p className="mt-3 text-base leading-relaxed text-gray-600">
              {lang === "ms"
                ? "Jawapan pantas untuk soalan yang sering ditanya sebelum anda menempah perkhidmatan pindah kami."
                : "Quick answers to the most common questions before you book your move with us."}
            </p>

            <div className="mt-5 overflow-hidden rounded-2xl p-5 text-white shadow-xl ring-1 ring-white/10" style={{ background: "linear-gradient(135deg,#0b2545 0%,#12376a 100%)" }}>
              <div className="flex items-center gap-3">
                <span className="icon-badge !h-11 !w-11 shrink-0 !rounded-xl"><Icon name="chat" size={22} /></span>
                <div>
                  <p className="text-base font-extrabold leading-tight">
                    {lang === "ms" ? "Ada soalan lain?" : "Still have questions?"}
                  </p>
                  <p className="mt-0.5 text-xs text-white/80">
                    {lang === "ms" ? "Hubungi atau WhatsApp kami terus." : "Call or WhatsApp us directly for help."}
                  </p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                <a href={L.wa()} data-track="faq-wa" target="_blank" rel="noopener noreferrer" className="btn btn-wa gap-2 !min-h-11 !px-3.5 text-sm font-bold whitespace-nowrap">
                  <Icon name="chat" size={17} />
                  {c.cta.stickyWa}
                </a>
                <a href={L.tel} data-track="faq-call" className="btn btn-orange gap-2 !min-h-11 !px-3.5 text-sm font-bold whitespace-nowrap">
                  <Icon name="phone" size={17} />
                  {c.cta.sticky}
                </a>
              </div>
            </div>
          </div>

          <FaqAccordion items={c.faq as [string, string][]} />
        </div>
      </section>),
    final: (
      <section className="relative isolate overflow-hidden bg-navy-dark py-12 text-center text-white sm:py-16">{bg(s.images.cta, "opacity-60")}<div className="absolute inset-0 bg-gradient-to-t from-navy-dark via-navy-dark/70 to-navy-dark/60" />
        <div className="container-x relative"><h2 className="mx-auto max-w-3xl text-3xl font-black leading-tight sm:text-5xl">{c.final.h2}</h2><p className="mx-auto mt-3 max-w-2xl text-lg text-white/90">{c.final.p1}</p><p className="mx-auto mt-1.5 max-w-2xl text-white/80">{c.final.p2}</p>
          <div className="mt-6 flex flex-col items-stretch justify-center gap-3 sm:flex-row"><CallBtn loc="final" /><WaBtn loc="final" /></div></div></section>),
  };
  return (<>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
    {doc.sections.filter((x) => x.visible).map((x) => <div key={x.id}>{blocks[x.id]}</div>)}
  </>);
}
