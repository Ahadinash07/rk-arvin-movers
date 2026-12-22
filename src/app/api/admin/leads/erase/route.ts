import { z } from "zod";
import { ADMIN, route } from "@/lib/auth";
import { leads, logAudit } from "@/lib/db";
// Right-to-erasure: delete every lead matching a phone number (digits compared) on request.
export const POST = route(ADMIN, async ({ user }, req) => {
  const { phone } = z.object({ phone: z.string().min(8).max(20) }).parse(await req.json().catch(() => null));
  const d = phone.replace(/\D/g, "");
  const n = await leads.removeWhere((l) => String(l.phone).replace(/\D/g, "") === d);
  await logAudit(user.email, `leads.erase:${n}`); // count only, no personal data in the audit log
  return Response.json({ n });
});
