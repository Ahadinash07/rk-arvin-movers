import { SALES, route } from "@/lib/auth";
import { leads } from "@/lib/db";
import { filterLeads } from "@/lib/lead-query";
export const GET = route(SALES, async (_c, req) => {
  const u = new URL(req.url); const p = Object.fromEntries(u.searchParams);
  const rows = filterLeads(await leads.list(), p);
  const size = Math.min(100, Math.max(5, Number(p.pageSize) || 20)), page = Math.max(1, Number(p.page) || 1);
  return Response.json({ total: rows.length, page, pageSize: size, rows: rows.slice((page - 1) * size, page * size) });
});
