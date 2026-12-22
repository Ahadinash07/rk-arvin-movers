import { SALES, route } from "@/lib/auth";
import { leads } from "@/lib/db";
import { leadCampaign, leadPage, leadSource } from "@/lib/lead-query";
const top = (m: Map<string, number>) => [...m].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, v]) => ({ k, v }));
export const GET = route(SALES, async () => {
  const all = await leads.list(); const MYT = 8 * 3600_000;
  const now = Date.now() + MYT; const day = Math.floor(now / 864e5) * 864e5;
  const dow = (new Date(day).getUTCDay() + 6) % 7; const month = Date.UTC(new Date(now).getUTCFullYear(), new Date(now).getUTCMonth(), 1);
  const t = (l: { createdAt: string }) => Date.parse(l.createdAt) + MYT;
  const src = new Map<string, number>(), camp = new Map<string, number>(), pg = new Map<string, number>(), st = new Map<string, number>();
  for (const l of all) for (const [m, k] of [[src, leadSource(l)], [camp, leadCampaign(l)], [pg, leadPage(l)], [st, l.status]] as const) m.set(k, (m.get(k) || 0) + 1);
  return Response.json({ total: all.length, today: all.filter((l) => t(l) >= day).length, week: all.filter((l) => t(l) >= day - dow * 864e5).length, month: all.filter((l) => t(l) >= month).length,
    bySource: top(src), byCampaign: top(camp), byPage: top(pg), byStatus: top(st) });
});
