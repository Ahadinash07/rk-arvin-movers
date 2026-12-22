import { z } from "zod";
import QRCode from "qrcode";
import { ALL, route, checkPassword, hashPassword, passwordOk } from "@/lib/auth";
import { users, sessions } from "@/lib/db";
import { newSecret, verifyTotp } from "@/lib/totp";
const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("password"), current: z.string(), next: z.string() }),
  z.object({ action: z.literal("2fa-setup") }),
  z.object({ action: z.literal("2fa-enable"), code: z.string() }),
  z.object({ action: z.literal("2fa-disable"), password: z.string() }),
]);
export const POST = route(ALL, async ({ user, session }, req) => {
  const b = schema.parse(await req.json().catch(() => null));
  if (b.action === "password") {
    if (!(await checkPassword(b.current, user.hash))) return Response.json({ error: "wrong password" }, { status: 400 });
    if (!passwordOk(b.next)) return Response.json({ error: "Password needs 12+ characters with letters and numbers" }, { status: 400 });
    await users.update(user.id, { hash: await hashPassword(b.next) }); await sessions.removeWhere((s) => s.userId === user.id && s.id !== session.id);
    return Response.json({ ok: true });
  }
  if (b.action === "2fa-setup") { const secret = newSecret(); await users.update(user.id, { totpSecret: secret, totpEnabled: false }); const uri = `otpauth://totp/RK%20ARVIN%20Admin:${encodeURIComponent(user.email)}?secret=${secret}&issuer=RK%20ARVIN%20Admin`; return Response.json({ secret, qr: await QRCode.toDataURL(uri, { width: 220, margin: 1 }), uri }); }
  if (b.action === "2fa-enable") { if (!user.totpSecret || !verifyTotp(user.totpSecret, b.code)) return Response.json({ error: "wrong code" }, { status: 400 }); await users.update(user.id, { totpEnabled: true }); return Response.json({ ok: true }); }
  if (!(await checkPassword(b.password, user.hash))) return Response.json({ error: "wrong password" }, { status: 400 });
  await users.update(user.id, { totpEnabled: false, totpSecret: undefined }); return Response.json({ ok: true });
});
