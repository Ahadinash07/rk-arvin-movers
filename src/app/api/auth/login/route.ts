import { NextResponse } from "next/server";
import { z } from "zod";
import { users } from "@/lib/db";
import { checkPassword, cookieHeader, createSession, DUMMY_HASH } from "@/lib/auth";
import { clientIp, limited } from "@/lib/ratelimit";
import { verifyTotp } from "@/lib/totp";
const schema = z.object({ email: z.string().email().max(200), password: z.string().min(1).max(200), code: z.string().max(10).optional() });
export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin || new URL(origin).host !== req.headers.get("host")) return NextResponse.json({ error: "bad origin" }, { status: 403 });
  const p = schema.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const email = p.data.email.toLowerCase();
  if (limited(`login-ip:${clientIp(req)}`, 10, 15 * 60_000) || limited(`login:${email}`, 10, 15 * 60_000)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  const user = (await users.list()).find((u) => u.email.toLowerCase() === email);
  const ok = await checkPassword(p.data.password, user?.hash ?? DUMMY_HASH); // constant-ish time whether or not the user exists
  if (!user || !user.active || !ok) return NextResponse.json({ error: "invalid_credentials" }, { status: 401 });
  if (user.totpEnabled) {
    if (!p.data.code) return NextResponse.json({ need2fa: true }, { status: 401 });
    if (!user.totpSecret || !verifyTotp(user.totpSecret, p.data.code)) return NextResponse.json({ error: "invalid_credentials", need2fa: true }, { status: 401 });
  }
  const { raw } = await createSession(user.id);
  return NextResponse.json({ ok: true }, { headers: { "set-cookie": cookieHeader(raw) } });
}
