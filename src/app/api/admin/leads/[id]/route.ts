import { z } from "zod";
import { SALES, route } from "@/lib/auth";
import { leads, users } from "@/lib/db";
import { STATUSES } from "@/lib/schemas";
import { clean } from "@/lib/sanitize";
type P = { id: string };
const patch = z.object({ status: z.enum(STATUSES).optional(), owner: z.string().max(100).optional(), followUp: z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/).optional(), note: z.string().max(2000).optional() });
export const GET = route<P>(SALES, async (_c, _r, { id }) => { const l = await leads.get(id); return l ? Response.json(l) : Response.json({ error: "not found" }, { status: 404 }); });
export const PATCH = route<P>(SALES, async ({ user }, req, { id }) => {
  const b = patch.parse(await req.json().catch(() => null));
  const at = new Date().toISOString(), by = user.email;
  const r = await leads.update(id, (cur) => {
    const out: Record<string, unknown> = {}; const act = [...(cur.activity || [])];
    if (b.status && b.status !== cur.status) { out.status = b.status; act.push({ at, by, text: `Status: ${cur.status} → ${b.status}` }); }
    if (b.owner !== undefined && b.owner !== cur.owner) { out.owner = clean(b.owner); act.push({ at, by, text: `Owner: ${clean(b.owner) || "unassigned"}` }); }
    if (b.followUp !== undefined && b.followUp !== cur.followUp) { out.followUp = b.followUp; act.push({ at, by, text: `Follow-up: ${b.followUp || "cleared"}` }); }
    if (b.note?.trim()) { out.notes = [...(cur.notes || []), { at, by, text: clean(b.note) }]; act.push({ at, by, text: "Note added" }); }
    return { ...out, activity: act };
  });
  return r ? Response.json(r) : Response.json({ error: "not found" }, { status: 404 });
});
