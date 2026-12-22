import { z } from "zod";
import { ADMIN, route, hashPassword, passwordOk } from "@/lib/auth";
import { users, logAudit } from "@/lib/db";
import { ROLES } from "@/lib/schemas";
import { clean } from "@/lib/sanitize";
export const GET = route(ADMIN, async () => Response.json((await users.list()).map(({ hash: _h, totpSecret: _t, ...u }) => u)));
export const POST = route(ADMIN, async ({ user }, req) => {
  const b = z.object({ email: z.string().email().max(200), name: z.string().min(1).max(100), role: z.enum(ROLES), password: z.string() }).parse(await req.json().catch(() => null));
  if (!passwordOk(b.password)) return Response.json({ error: "Password needs 12+ characters with letters and numbers" }, { status: 400 });
  if ((await users.list()).some((u) => u.email.toLowerCase() === b.email.toLowerCase())) return Response.json({ error: "email exists" }, { status: 409 });
  const u = await users.create({ email: b.email.toLowerCase(), name: clean(b.name), role: b.role, hash: await hashPassword(b.password), totpEnabled: false, active: true, createdAt: new Date().toISOString() });
  await logAudit(user.email, "user.create"); return Response.json({ id: u.id });
});
