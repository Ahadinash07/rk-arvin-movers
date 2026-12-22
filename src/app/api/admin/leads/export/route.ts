import { SALES, route } from "@/lib/auth";
import { leads, logAudit } from "@/lib/db";
import { filterLeads, leadCampaign, leadSource } from "@/lib/lead-query";
import { toCsv } from "@/lib/csv";
export const GET = route(SALES, async ({ user }, req) => {
  const rows = filterLeads(await leads.list(), Object.fromEntries(new URL(req.url).searchParams)).map((l) => ({ ...l, source: leadSource(l), campaign: leadCampaign(l), attribution: l.attribution, first: l.first, internalNotes: (l.notes || []).map((n: any) => n.text).join(" | ") }));
  const cols = ["id", "createdAt", "status", "duplicate", "owner", "followUp", "name", "phone", "pickup", "destination", "date", "property", "lorry", "helpers", "requirements", "internalNotes", "lang", "device", "browser", "source", "campaign", "landingUrl", "referrer", "attribution", "first"];
  await logAudit(user.email, `leads.export:${rows.length}`);
  return new Response(toCsv(rows, cols), { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": "attachment; filename=leads.csv", "cache-control": "no-store" } });
});
