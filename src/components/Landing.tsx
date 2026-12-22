import Image, { getImageProps } from "next/image";
import Lorry from "./Lorry";
import Icon from "./Icon";
import QuoteForm from "./QuoteForm";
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
    return (<picture><source media="(min-width: 1024px)" srcSet={d.props.srcSet ?? d.props.src} width={hd.width} height={hd.height} /><img {...m.props} alt={hm.alt[lang]} className="h-auto w-full lg:h-full lg:object-cover lg:object-[75%_bottom]" /></picture>);
  })() : null;
  const bg = (id?: string, cls = "opacity-50") => { const m = byId(id); return m ? <Image src={`/media/${m.file}`} alt="" width={m.width} height={m.height} sizes="100vw" unoptimized className={`absolute inset-0 h-full w-full object-cover ${cls}`} /> : null; };

  const blocks: Record<string, React.ReactNode> = {
    hero: (<>
      <section className="relative isolate overflow-hidden bg-gradient-to-b from-navy to-navy-dark text-white">
        {heroPic && <div className="absolute inset-0 z-0 hidden lg:block">{heroPic}<div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-navy-dark via-navy-dark/80 to-navy-dark/20" /><div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-navy-dark/70 to-transparent" /></div>}
        <div className="container-x relative z-10 grid items-start gap-10 pb-10 pt-10 sm:pt-14 lg:grid-cols-[1.15fr_.85fr] lg:gap-12 lg:pb-24 lg:pt-16">
          <div className="lg:pt-6">
            <p className="fade-up inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-extrabold uppercase tracking-[.14em] text-[#ffd2b0] ring-1 ring-white/20 backdrop-blur"><span className="h-2 w-2 rounded-full bg-[#4ade80]" />{c.tagline}</p>
            <h1 className="fade-up d1 mt-5 text-[2rem] font-black leading-[1.06] tracking-tight sm:text-5xl lg:text-[3.3rem]">{h1}</h1>
            <p className="fade-up d2 mt-5 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg">{c.hero.p1}</p>
            <ul className="fade-up d2 mt-6 grid max-w-xl gap-2.5 sm:grid-cols-2">{(c.hero.chips ?? []).map((t, i) => <li key={t} className="flex items-center gap-3 rounded-2xl bg-white/10 p-3 ring-1 ring-white/15 backdrop-blur"><span className="icon-badge !h-10 !w-10 shrink-0 !rounded-xl"><Icon name={chipIcons[i % 4]} size={20} /></span><span className="text-sm font-bold leading-snug">{t}</span></li>)}</ul>
            <div className="fade-up d3 mt-7 hidden flex-wrap items-center gap-3 sm:flex"><WaBtn loc="hero" /><a href={L.tel} data-track="hero-number" className="inline-flex min-h-11 items-center gap-2 text-lg font-extrabold"><span className="pulse inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#b84a07]"><Icon name="phone" size={18} /></span>{s.phone.replace(/^\+60(\d{2})(\d{3})(\d{4})$/, "+60 $1-$2 $3")}</a></div>
          </div>
          <div id="contact" className="scroll-mt-24 rounded-3xl bg-white p-5 text-navy shadow-2xl shadow-black/40 ring-1 ring-white/20 sm:p-7">
            <p className="eyebrow">{c.hero.cardTitle ? "" : ""}{lang === "ms" ? "Percuma · Tanpa komitmen" : "Free · No obligation"}</p>
            <h2 className="mt-2 text-2xl font-black leading-tight sm:text-3xl">{c.form.h2}</h2><p className="mb-5 mt-2 text-sm text-gray-600">{c.form.intro}</p>
            <QuoteForm headline={approved?.key} compact />
          </div>
        </div>
        {heroPic && <div className="relative z-0 lg:hidden"><div className="mx-4 mb-8 overflow-hidden rounded-3xl shadow-2xl ring-1 ring-white/10">{heroPic}</div></div>}
      </section></>),
    about: (
      <section id="about" className="container-x py-16 sm:py-24"><div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div><p className="eyebrow">{c.nav.about}</p><h2 className="section-title mt-3">{c.about.h2}</h2><p className="mt-5 text-lg leading-relaxed text-gray-700">{c.about.p1}</p><p className="mt-3 leading-relaxed text-gray-700">{c.about.p2}</p><div className="mt-8"><CallBtn loc="about" cls="w-full sm:w-auto" /></div></div>
        <div className="card p-6 sm:p-8"><h3 className="text-xl font-extrabold text-navy">{c.about.why}</h3>
          <ul className="mt-5 grid gap-3 sm:grid-cols-1">{c.about.list.map((t) => <li key={t} className="flex items-start gap-3"><span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#127a37] text-white"><Icon name="check" size={14} /></span><span className="text-gray-800">{t}</span></li>)}</ul></div>
      </div>
        <dl className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-white/10 text-center text-white shadow-xl lg:grid-cols-4" style={{ background: "linear-gradient(135deg,#0b2545,#12376a)" }}>
          {facts.map(([n, l]) => <div key={l} className="px-4 py-7 sm:py-9"><dt className="text-4xl font-black text-[#ffb27a] sm:text-5xl">{n}</dt><dd className="mt-2 text-sm font-bold uppercase tracking-wider text-white/90">{l}</dd></div>)}
        </dl></section>),
    services: (
      <section id="services" className="bg-gradient-to-b from-slate-50 to-white py-16 sm:py-24"><div className="container-x">
        <p className="eyebrow">{c.nav.services}</p><h2 className="section-title mt-3 max-w-3xl">{c.services.h2}</h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {c.services.items.map(([t, d], i) => (
            <article key={t} className="card flex flex-col p-6"><span className="icon-badge"><Icon name={serviceIcons[i % 6]} size={26} /></span>
              <h3 className="mt-5 text-xl font-extrabold text-navy">{t}</h3><p className="mt-2 flex-1 leading-relaxed text-gray-700">{d}</p>
              <a href={L.wa(enquire(t))} data-track={`service:${t}`} target="_blank" rel="noopener noreferrer" className="link-arrow mt-4">{c.cta.enquire}<Icon name="arrow" size={18} /></a></article>))}
        </div></div></section>),
    vehicles: (
      <section id="vehicles" className="container-x py-16 sm:py-24">
        <p className="eyebrow">{c.nav.vehicles}</p><h2 className="section-title mt-3 max-w-3xl">{c.vehicles.h2}</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {c.vehicles.items.map(([t, d], i) => { const im = byId(s.images.vehicles[i]); return (
            <article key={t} className="card flex flex-col overflow-hidden">
              <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                {im ? <Image src={`/media/${im.file}`} alt={im.alt[lang]} width={im.width} height={im.height} sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw" unoptimized className="h-full w-full object-cover transition-transform duration-500 hover:scale-105" /> : <Lorry label={lorryLabels[i]} box={i === 3} className="h-full w-full" />}
                <span className="absolute left-3 top-3 rounded-full bg-[#b84a07] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-white shadow">{c.form.lorries[i]}</span></div>
              <div className="flex flex-1 flex-col p-5"><h3 className="text-lg font-extrabold text-navy">{t}</h3><p className="mt-2 flex-1 text-sm leading-relaxed text-gray-700">{d}</p>
                <a href={L.wa(enquire(t))} data-track={`vehicle:${VEHICLE_KEYS[i]}`} target="_blank" rel="noopener noreferrer" className="btn btn-orange mt-5 w-full">{c.cta.quote}</a></div></article>); })}
        </div>
        <p className="mt-4 text-xs text-gray-500">{c.vehicles.note}</p>
      </section>),
    areas: (
      <section id="areas" className="relative isolate overflow-hidden bg-navy-dark py-16 text-white sm:py-24">{bg(s.images.areas)}<div className="absolute inset-0 bg-gradient-to-b from-navy-dark/80 via-navy-dark/60 to-navy-dark/90" />
        <div className="container-x relative"><p className="eyebrow eyebrow-light">{c.nav.areas}</p><h2 className="section-title mt-3 max-w-3xl !text-white">{c.areas.h2}</h2><p className="mt-4 max-w-3xl text-lg text-white/90">{c.areas.p}</p>
          <ul className="mt-8 flex flex-wrap gap-3">{c.areas.list.map((a) => <li key={a} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2.5 text-sm font-bold ring-1 ring-white/20 backdrop-blur"><Icon name="pin" size={16} className="text-[#ffb27a]" />{a}</li>)}</ul>
          <a href={L.wa(enquire(c.cta.avail.toLowerCase()))} data-track="areas" target="_blank" rel="noopener noreferrer" className="btn btn-orange mt-8">{c.cta.avail}</a></div></section>),
    steps: (
      <section className="container-x py-16 sm:py-24"><p className="eyebrow">{c.steps.label}</p><h2 className="section-title mt-3 max-w-3xl">{c.steps.h2}</h2>
        <ol className="relative mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-4">
          <div aria-hidden="true" className="absolute left-[10%] right-[10%] top-7 hidden h-0.5 bg-gradient-to-r from-orange/20 via-orange to-orange/20 lg:block" />
          {c.steps.items.map(([t, d], i) => (
            <li key={t} className="relative text-center lg:px-2"><span className="relative z-10 mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#f26b0f] to-[#c2410c] text-xl font-black text-white shadow-lg shadow-orange-900/30 ring-4 ring-white">{i + 1}</span>
              <h3 className="mt-4 text-lg font-extrabold text-navy"><span className="sr-only">{c.steps.label} {i + 1} – </span>{t}</h3><p className="mt-2 text-sm leading-relaxed text-gray-700">{d}</p></li>))}
        </ol></section>),
    testimonials: (
      <section className="bg-slate-50 py-16 sm:py-24"><div className="container-x"><p className="eyebrow">{lang === "ms" ? "Ulasan" : "Reviews"}</p><h2 className="section-title mt-3">{c.testimonials.h2}</h2>
        {doc.testimonials.length ? (
          <div className="-mx-4 mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-4 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">{doc.testimonials.map((t) => (
            <figure key={t.id} className="card w-[85%] shrink-0 snap-center p-6 md:w-auto"><div className="text-xl tracking-widest text-[#f26b0f]" aria-hidden="true">★★★★★</div>
              <blockquote className="mt-3 leading-relaxed text-gray-700">“{t[lang] || t.en}”</blockquote>
              <figcaption className="mt-5 flex items-center gap-3"><span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-navy font-black text-white">{t.name.slice(0, 1).toUpperCase()}</span><span className="text-sm font-extrabold text-navy">{t.name}{t.location && <span className="block font-medium text-gray-600">{t.location}</span>}</span></figcaption></figure>))}</div>
        ) : (
          <div className="card mt-8 flex flex-col items-center gap-4 p-8 text-center sm:p-10"><span className="icon-badge"><Icon name="chat" size={26} /></span>
            <p className="max-w-xl text-lg text-gray-700">{lang === "ms" ? "Sudah pernah berpindah bersama kami? Kongsikan pengalaman anda melalui WhatsApp." : "Moved with us before? Share your experience with us on WhatsApp."}</p>
            <a href={L.wa(reviewsMsg)} data-track="reviews" target="_blank" rel="noopener noreferrer" className="btn btn-wa gap-2"><Icon name="chat" size={20} />{c.cta.wa}</a></div>)}
      </div></section>),
    contact: (
      <section className="bg-gradient-to-b from-slate-50 to-slate-100 py-16 sm:py-24"><div className="container-x">
        <div className="grid gap-6 lg:grid-cols-3">
          {[["phone", c.cta.call, s.phone.replace(/^\+60(\d{2})(\d{3})(\d{4})$/, "+60 $1-$2 $3"), L.tel, "contact-call"], ["chat", "WhatsApp", c.cta.wa, L.wa(), "contact-wa"], ["pin", lang === "ms" ? "Alamat" : "Address", s.address, "", ""]].map(([ic, t, v, href, tr]) => {
            const inner = (<><span className="icon-badge shrink-0"><Icon name={ic} size={26} /></span><span><span className="block text-sm font-extrabold uppercase tracking-wider text-[#b84a07]">{t}</span><span className="mt-1 block text-lg font-extrabold text-navy">{v}</span></span></>);
            return href ? <a key={t} href={href} data-track={tr} {...(tr === "contact-wa" ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="card flex min-h-24 items-center gap-4 p-6">{inner}</a> : <div key={t} className="card flex min-h-24 items-center gap-4 p-6">{inner}</div>;
          })}
        </div></div></section>),
    faq: (
      <section className="container-x py-16 sm:py-24"><p className="eyebrow">FAQ</p><h2 className="section-title mt-3">{c.faqH}</h2>
        <div className="mt-8 grid items-start gap-3 lg:grid-cols-2 lg:gap-4">{c.faq.map(([q, a]) => (
          <details key={q} className="card group p-0 !shadow-sm"><summary className="flex min-h-14 cursor-pointer items-center justify-between gap-4 px-5 py-3 font-bold text-navy"><span>{q}</span><span className="faq-plus inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange/10 text-xl font-black text-[#b84a07]" aria-hidden="true">+</span></summary><p className="px-5 pb-5 leading-relaxed text-gray-700">{a}</p></details>))}</div></section>),
    final: (
      <section className="relative isolate overflow-hidden bg-navy-dark py-20 text-center text-white sm:py-28">{bg(s.images.cta, "opacity-60")}<div className="absolute inset-0 bg-gradient-to-t from-navy-dark via-navy-dark/70 to-navy-dark/60" />
        <div className="container-x relative"><h2 className="mx-auto max-w-3xl text-3xl font-black leading-tight sm:text-5xl">{c.final.h2}</h2><p className="mx-auto mt-5 max-w-2xl text-lg text-white/90">{c.final.p1}</p><p className="mx-auto mt-2 max-w-2xl text-white/80">{c.final.p2}</p>
          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row"><CallBtn loc="final" /><WaBtn loc="final" /></div></div></section>),
  };
  return (<>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
    {doc.sections.filter((x) => x.visible).map((x) => <div key={x.id}>{blocks[x.id]}</div>)}
  </>);
}
