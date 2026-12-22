import { z } from "zod";
import { ADMIN, route, hashPassword, passwordOk } from "@/lib/auth";
import { users, sessions, logAudit } from "@/lib/db";
import { ROLES } from "@/lib/schemas";
type P = { id: string };
export const PATCH = route<P>(ADMIN, async ({ user }, req, { id }) => {
  const b = z.object({ role: z.enum(ROLES).optional(), active: z.boolean().optional(), password: z.string().optional() }).parse(await req.json().catch(() => null));
  if (id === user.id && (b.active === false || (b.role && b.role !== "admin"))) return Response.json({ error: "cannot demote or disable yourself" }, { status: 400 });
  const patch: Record<string, unknown> = {};
  if (b.role) patch.role = b.role; if (b.active !== undefined) patch.active = b.active;
  if (b.password) { if (!passwordOk(b.password)) return Response.json({ error: "weak password" }, { status: 400 }); patch.hash = await hashPassword(b.password); }
  const r = await users.update(id, patch); if (!r) return Response.json({ error: "not found" }, { status: 404 });
  if (b.active === false || b.password || b.role) await sessions.removeWhere((s) => s.userId === id);
  await logAudit(user.email, "user.update"); return Response.json({ ok: true });
});
export const DELETE = route<P>(ADMIN, async ({ user }, _r, { id }) => {
  if (id === user.id) return Response.json({ error: "cannot delete yourself" }, { status: 400 });
  await users.remove(id); await sessions.removeWhere((s) => s.userId === id); await logAudit(user.email, "user.delete"); return Response.json({ ok: true });
});
