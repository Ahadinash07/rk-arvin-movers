"use client";
import { useEffect, useState } from "react";
import { consentUpdate, getConsent } from "@/lib/track";
import { PATHS } from "@/lib/site";
import { useSite } from "./SiteContext";
export default function ConsentBanner() {
  const { lang, c } = useSite();
  const [show, setShow] = useState(false);
  useEffect(() => { setShow(getConsent() === null); }, []);
  if (!show) return null;
  const choose = (g: boolean) => { consentUpdate(g); setShow(false); };
  return (
    <div role="dialog" aria-label="Cookie consent" className="fade-up fixed inset-x-0 bottom-20 z-[60] mx-auto max-w-3xl px-3 md:bottom-4">
      <div className="rounded-xl bg-navy-dark p-4 text-sm text-white shadow-2xl sm:flex sm:items-center sm:gap-4">
        <p className="mb-3 flex-1 sm:mb-0">{c.consent.text} <a className="underline" href={PATHS.privacy[lang]}>{c.footer.privacy}</a></p>
        <div className="flex gap-2">
          <button onClick={() => choose(false)} className="btn border border-white/60 text-white">{c.consent.no}</button>
          <button onClick={() => choose(true)} className="btn btn-orange">{c.consent.ok}</button>
        </div>
      </div>
    </div>
  );
}
