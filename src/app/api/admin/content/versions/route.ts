import { CMS, route } from "@/lib/auth";
import { restore } from "@/lib/site-doc";
import { logAudit, versions } from "@/lib/db";
export const GET = route(CMS, async () => Response.json((await versions.list()).map(({ id, at, by }) => ({ id, at, by })).reverse()));
export const POST = route(CMS, async ({ user }, req) => {
  const { id } = await req.json().catch(() => ({}));
  if (typeof id !== "string" || !(await restore(id))) return Response.json({ error: "not found" }, { status: 404 });
  await logAudit(user.email, "content.restore"); return Response.json({ ok: true });
});
