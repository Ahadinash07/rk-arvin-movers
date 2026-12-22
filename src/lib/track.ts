"use client";
const KEYS = ["utm_source","utm_medium","utm_campaign","utm_term","utm_content","utm_id","gclid","gbraid","wbraid","fbclid","fbc","fbp","msclkid","ttclid","li_fat_id","twclid","campaignid","adgroupid","adid","keyword","matchtype","network","device","placement"];
const DAYS90 = 90 * 864e5;
type Rec = Record<string, string>;
declare global { interface Window { dataLayer: unknown[]; gtag?: (...a: unknown[]) => void; fbq?: (...a: unknown[]) => void; __rkGtm?: boolean; } }
export const getConsent = () => { try { return localStorage.getItem("rk_consent"); } catch { return null; } };
export function pushEvent(event: string, data: Record<string, unknown> = {}) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...data });
  if (!window.__rkGtm && window.gtag) window.gtag("event", event, data); // GA4 direct when GTM is not used
}
function cookie(n: string) { return document.cookie.split("; ").find((c) => c.startsWith(n + "="))?.split("=")[1] ?? ""; }
export function currentParams(): Rec {
  const out: Rec = {}; const sp = new URLSearchParams(location.search); let extra = 0;
  sp.forEach((v, k) => {
    k = k.slice(0, 40);
    if (KEYS.includes(k)) out[k] = v.slice(0, 300);
    else if (extra < 20 && /^[\w.-]+$/.test(k)) { out["x_" + k] = v.slice(0, 200); extra++; }
  });
  const fbc = cookie("_fbc"), fbp = cookie("_fbp");
  if (fbc) out.fbc = fbc; if (fbp) out.fbp = fbp;
  return out;
}
function load(key: string): Rec | null {
  try { const o = JSON.parse(localStorage.getItem(key) || "null"); if (o && o.exp > Date.now()) return o.data; localStorage.removeItem(key); } catch {}
  return null;
}
const save = (key: string, data: Rec) => { try { localStorage.setItem(key, JSON.stringify({ data, exp: Date.now() + DAYS90 })); } catch {} };
const hasSignal = (p: Rec) => Object.keys(p).length > 0;
let memLast: Rec = {}, memFirst: Rec = {};
export function capture() {
  const p = currentParams();
  const meta = { landing: location.href.slice(0, 500), referrer: document.referrer.slice(0, 500), ts: new Date().toISOString() };
  const consent = getConsent() === "granted";
  const stored = consent ? load("rk_first") : null;
  if (hasSignal(p) || !stored) {
    memLast = { ...p, ...meta };
    if (!Object.keys(memFirst).length) memFirst = stored ?? { ...p, ...meta };
    if (consent) { save("rk_last", memLast); if (!stored) save("rk_first", memFirst); }
  } else { memFirst = stored; memLast = load("rk_last") ?? { ...p, ...meta }; }
}
export const getAttribution = () => ({ last: memLast, first: Object.keys(memFirst).length ? memFirst : memLast });
export function consentUpdate(granted: boolean) {
  try { localStorage.setItem("rk_consent", granted ? "granted" : "denied"); } catch {}
  const v = granted ? "granted" : "denied";
  window.gtag?.("consent", "update", { ad_storage: v, analytics_storage: v, ad_user_data: v, ad_personalization: v });
  window.fbq?.("consent", granted ? "grant" : "revoke");
  if (granted) capture();
}
