import { CMS, route } from "@/lib/auth";
import { publish } from "@/lib/site-doc";
import { logAudit } from "@/lib/db";
export const POST = route(CMS, async ({ user }) => { await publish(user.email); await logAudit(user.email, "content.publish"); return Response.json({ ok: true }); });
