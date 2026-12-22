"use client";
import { useRef, useState } from "react";
import { buildLeadSchema } from "@/lib/lead";
import { mergeCfg } from "@/lib/form-fields";
import Script from "next/script";
import { PATHS } from "@/lib/site";
import { useSite } from "./SiteContext";
import { getAttribution, pushEvent } from "@/lib/track";

export default function QuoteForm({ defaultLorry = "", headline = "", compact = false }: { defaultLorry?: string; headline?: string; compact?: boolean }) {
  const { lang, c: all, s, wa } = useSite();
  const c = all.form;
  const ts = s.tracking.turnstileSiteKey;
  const cfg = mergeCfg(s.formFields);
  const schema = buildLeadSchema(cfg);
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "error" | "limit">("idle");
  const started = useRef(false);
  const lock = useRef(false);
  const today = new Date().toISOString().slice(0, 10);
  const lorryVals = ["1 Ton", "3 Ton", "5 Ton", "Box Truck", "Not Sure"];
  const propVals = ["House", "Apartment", "Condominium", "Office"];

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (lock.current) return;
    const fd = new FormData(e.currentTarget);
    const eventId = crypto.randomUUID();
    const { first, last } = getAttribution();
    const g = (k: string) => (fd.get(k) ?? "") as string;
    const payload = {
      name: g("name"), phone: g("phone"), pickup: g("pickup"), destination: g("destination"),
      date: g("date"), property: g("property"), lorry: g("lorry"), helpers: g("helpers"),
      notes: g("notes"), consent: fd.get("consent") === "on", lang, eventId, website: fd.get("website") || "",
      attribution: last, first, headline, turnstile: fd.get("cf-turnstile-response") || "", landingUrl: location.href.slice(0, 500), referrer: document.referrer.slice(0, 500),
    };
    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), true])));
      setStatus("idle");
      return;
    }
    setErrors({}); lock.current = true; setStatus("sending");
    try {
      const res = await fetch("/api/lead", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(parsed.data) });
      if (res.status === 429) { setStatus("limit"); lock.current = false; return; }
      if (!res.ok) throw new Error();
      const d = parsed.data;
      const L = lang === "ms"
        ? { hi: "Hai RK ARVIN MOVERS, saya nak sebut harga pindah rumah.", name: "Nama", phone: "Telefon", pickup: "Ambil", destination: "Destinasi", date: "Tarikh", property: "Kediaman", lorry: "Lori", helpers: "Pembantu", notes: "Nota" }
        : { hi: "Hello RK ARVIN MOVERS, I would like a free moving quote.", name: "Name", phone: "Phone", pickup: "Pickup", destination: "Destination", date: "Date", property: "Property", lorry: "Lorry", helpers: "Helpers", notes: "Notes" };
      const text = [L.hi, ...(["name", "phone", "pickup", "destination", "date", "property", "lorry", "helpers", "notes"] as const)
        .filter((k) => cfg[k].enabled && String(d[k] ?? "") !== "").map((k) => `${L[k]}: ${d[k]}`)].join("\n");
      try { sessionStorage.setItem("rk_wa", wa(text)); } catch {}
      // conversion fires once, only after the server confirmed the save; same event_id is used by the server-side Meta CAPI call
      pushEvent("generate_lead", { event_id: eventId, lead_language: lang });
      window.fbq?.("track", "Lead", {}, { eventID: eventId });
      if (s.tracking.adsId && s.tracking.adsLabel && window.gtag) window.gtag("event", "conversion", { send_to: `${s.tracking.adsId}/${s.tracking.adsLabel}`, transaction_id: eventId });
      location.href = PATHS.thanks[lang];
    } catch { setStatus("error"); lock.current = false; (window as unknown as { turnstile?: { reset(): void } }).turnstile?.reset(); }
  }

  const inp = (n: string) => `mt-1 w-full min-h-12 rounded-lg border px-3 py-2 text-base transition-all duration-200 focus:border-orange focus:outline-none focus:ring-2 focus:ring-orange/25 ${errors[n] ? "border-red-600 bg-red-50" : "border-gray-300 hover:border-gray-400"}`;
  const span = compact ? "col-span-2" : "sm:col-span-2";
  const wide = compact ? "col-span-2" : "";
  const lab = "block text-sm font-semibold text-navy";
  const Err = ({ n }: { n: string }) => errors[n] ? <span id={`${n}-e`} className="text-sm text-red-700">{c.req}</span> : null;
  return (
    <form onSubmit={onSubmit} noValidate
      onFocus={() => { if (!started.current) { started.current = true; pushEvent("form_start", { lang }); } }}
      className={`grid gap-2.5 ${compact ? "grid-cols-2" : "sm:grid-cols-2"}`} aria-describedby="form-status">
      <div className="hidden" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {cfg.name.enabled && <label className={lab}>{c.name} *<input name="name" autoComplete="name" aria-required="true" className={inp("name")} aria-invalid={!!errors.name} /><Err n="name" /></label>}
      {cfg.phone.enabled && <label className={lab}>{c.phone} *<input name="phone" type="tel" inputMode="tel" autoComplete="tel" aria-required="true" className={inp("phone")} aria-invalid={!!errors.phone} /><Err n="phone" /></label>}
      {cfg.pickup.enabled && <label className={`${lab} ${wide}`}>{c.pickup}{cfg.pickup.required ? " *" : ""}<input name="pickup" autoComplete="street-address" aria-required={cfg.pickup.required} className={inp("pickup")} aria-invalid={!!errors.pickup} /><Err n="pickup" /></label>}
      {cfg.destination.enabled && <label className={`${lab} ${wide}`}>{c.destination}{cfg.destination.required ? " *" : ""}<input name="destination" aria-required={cfg.destination.required} className={inp("destination")} aria-invalid={!!errors.destination} /><Err n="destination" /></label>}
      {cfg.date.enabled && <label className={lab}>{c.date}{cfg.date.required ? " *" : ""}<input name="date" type="date" min={today} aria-required={cfg.date.required} className={inp("date")} aria-invalid={!!errors.date} /><Err n="date" /></label>}
      {cfg.property.enabled && <label className={lab}>{c.property}{cfg.property.required ? " *" : ""}<select name="property" className={inp("property")}>{!cfg.property.required && <option value="">—</option>}{propVals.map((v, i) => <option key={v} value={v}>{c.props[i]}</option>)}</select></label>}
      {cfg.lorry.enabled && <label className={lab}>{c.lorry}{cfg.lorry.required ? " *" : ""}<select name="lorry" defaultValue={defaultLorry || "Not Sure"} className={inp("lorry")}>{!cfg.lorry.required && <option value="">—</option>}{lorryVals.map((v, i) => <option key={v} value={v}>{c.lorries[i]}</option>)}</select></label>}
      {cfg.helpers.enabled && <label className={lab}>{c.helpers}{cfg.helpers.required ? " *" : ""}<input name="helpers" type="number" inputMode="numeric" min={0} max={20} defaultValue={2} aria-required={cfg.helpers.required} className={inp("helpers")} aria-invalid={!!errors.helpers} /><Err n="helpers" /></label>}
      {cfg.notes.enabled && <label className={`${lab} ${span}`}>{c.notes}{cfg.notes.required ? " *" : ""}<textarea name="notes" rows={3} maxLength={1000} aria-required={cfg.notes.required} className={inp("notes")} aria-invalid={!!errors.notes} /><Err n="notes" /></label>}
      <label className={`flex items-start gap-3 text-sm ${span} ${errors.consent ? "text-red-700" : ""}`}>
        <input name="consent" type="checkbox" className="mt-1 h-6 w-6 shrink-0 accent-orange" aria-invalid={!!errors.consent} />
        <span>{c.consent} <a className="underline" href={PATHS.privacy[lang]}>{c.privacy}</a>.</span>
      </label>
      {ts && <><Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="lazyOnload" /><div className={`cf-turnstile ${span}`} data-sitekey={ts} /></>}
      <div className={span}>
        <button type="submit" disabled={status === "sending"} className="btn btn-orange w-full disabled:opacity-60">{status === "sending" ? c.sending : c.submit}</button>
        <p id="form-status" role="status" aria-live="polite" className="mt-2 text-sm text-red-700">
          {Object.keys(errors).length ? c.err : status === "error" ? c.fail : status === "limit" ? c.limit : ""}
        </p>
      </div>
    </form>
  );
}
