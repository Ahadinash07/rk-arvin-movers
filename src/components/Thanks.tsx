"use client";
import { useEffect, useState } from "react";
import { PATHS } from "@/lib/site";
import { useSite } from "./SiteContext";
export default function Thanks() {
  const { lang, c, s, tel, wa } = useSite();
  const [link, setLink] = useState(wa());
  useEffect(() => { try { const v = sessionStorage.getItem("rk_wa"); if (v?.startsWith(`https://wa.me/${s.whatsapp}`)) setLink(v); } catch {} }, [s.whatsapp]);
  return (
    <section className="container-x py-10 text-center sm:py-12">
      <h1 className="text-3xl font-extrabold text-navy sm:text-4xl">{c.thanks.h1}</h1>
      <p className="mx-auto mt-4 max-w-xl">{c.thanks.p}</p>
      <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row">
        <a href={link} data-track="thank-you" target="_blank" rel="noopener noreferrer" className="btn btn-wa">{c.thanks.send}</a>
        <a href={tel} data-track="thank-you" className="btn btn-orange">📞 {s.phone}</a>
        <a href={PATHS.home[lang]} className="btn btn-ghost">{c.thanks.back}</a>
      </div>
    </section>
  );
}
