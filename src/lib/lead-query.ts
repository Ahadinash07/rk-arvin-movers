import type { Lead } from "./schemas";
export const leadSource = (l: Lead) => { const a = (l.attribution || {}) as Record<string, string>;
  return a.utm_source || (a.gclid || a.gbraid || a.wbraid ? "google" : a.fbclid ? "facebook" : a.msclkid ? "bing" : a.ttclid ? "tiktok" : "direct"); };
export const leadCampaign = (l: Lead) => ((l.attribution || {}) as Record<string, string>).utm_campaign || "(none)";
export const leadPage = (l: Lead) => { try { return new URL(String(l.landingUrl)).pathname || "/"; } catch { return "(unknown)"; } };
export type LeadQuery = { q?: string; status?: string; from?: string; to?: string; sort?: string; dir?: string; source?: string; campaign?: string; dup?: string };
export function filterLeads(all: Lead[], p: LeadQuery) {
  const q = (p.q || "").toLowerCase().trim();
  let r = all.filter((l) => {
    if (p.status && l.status !== p.status) return false;
    if (p.source && leadSource(l) !== p.source) return false;
    if (p.campaign && leadCampaign(l) !== p.campaign) return false;
    if (p.dup === "1" && !l.duplicate) return false;
    if (p.from && l.createdAt.slice(0, 10) < p.from) return false;
    if (p.to && l.createdAt.slice(0, 10) > p.to) return false;
    if (q && ![l.name, l.phone, l.pickup, l.destination, l.requirements, leadCampaign(l), leadSource(l)].some((v) => String(v ?? "").toLowerCase().includes(q))) return false;
    return true;
  });
  const key = ["createdAt", "name", "status", "date", "followUp"].includes(p.sort || "") ? (p.sort as string) : "createdAt";
  const dir = p.dir === "asc" ? 1 : -1;
  r = r.sort((a, b) => (String(a[key] ?? "") < String(b[key] ?? "") ? -1 : String(a[key] ?? "") > String(b[key] ?? "") ? 1 : 0) * dir);
  return r;
}
