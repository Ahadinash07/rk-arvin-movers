import { z } from "zod";
import { SALES, route, HttpError } from "@/lib/auth";
import { leads, logAudit } from "@/lib/db";
import { STATUSES } from "@/lib/schemas";
import { clean } from "@/lib/sanitize";
const schema = z.object({ ids: z.array(z.string().max(60)).min(1).max(500), action: z.enum(["status", "owner", "delete"]), value: z.string().max(100).optional() });
export const POST = route(SALES, async ({ user }, req) => {
  const b = schema.parse(await req.json().catch(() => null));
  const ids = new Set(b.ids); const at = new Date().toISOString();
  if (b.action === "delete") {
    if (user.role !== "admin") throw new HttpError(403, "forbidden"); // deleting leads is admin-only
    const n = await leads.removeWhere((l) => ids.has(l.id)); await logAudit(user.email, `leads.bulk_delete:${n}`); return Response.json({ n });
  }
  let patch: (l: any) => object;
  if (b.action === "status") { const v = z.enum(STATUSES).parse(b.value); patch = (l) => ({ status: v, activity: [...l.activity, { at, by: user.email, text: `Status: ${l.status} → ${v}` }] }); }
  else { const v = clean(b.value ?? ""); patch = (l) => ({ owner: v, activity: [...l.activity, { at, by: user.email, text: `Owner: ${v || "unassigned"}` }] }); }
  let n = 0; for (const id of ids) if (await leads.update(id, patch)) n++;
  return Response.json({ n });
});
