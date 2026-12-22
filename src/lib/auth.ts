import crypto from "crypto";
import bcrypt from "bcryptjs";
import { sessions, users } from "./db";
import type { Role, User, Session } from "./schemas";
import { SITE } from "./site";

export const COOKIE = "rk_sid";
export const SESSION_MS = 8 * 3600_000;
export const hashPassword = (p: string) => bcrypt.hash(p, 12);
export const checkPassword = (p: string, h: string) => bcrypt.compare(p, h);
export const DUMMY_HASH = bcrypt.hashSync("dummy-password-for-timing", 12);
const sha = (s: string) => crypto.createHash("sha256").update(s).digest("hex");
export const passwordOk = (p: string) => p.length >= 12 && p.length <= 200 && /[a-z]/i.test(p) && /\d/.test(p);

export async function createSession(userId: string) {
  const raw = crypto.randomBytes(32).toString("base64url");
  const csrf = crypto.randomBytes(24).toString("base64url");
  await sessions.create({ id: sha(raw), userId, csrf, expires: Date.now() + SESSION_MS, createdAt: Date.now() });
  return { raw, csrf };
}
export const cookieHeader = (raw: string, maxAge = SESSION_MS / 1000) =>
  `${COOKIE}=${raw}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${SITE.url.startsWith("https") ? "; Secure" : ""}`;
export function readCookie(header: string | null | undefined, name = COOKIE) {
  return header?.split(/;\s*/).find((c) => c.startsWith(name + "="))?.slice(name.length + 1) || "";
}
export async function sessionFromCookie(header: string | null | undefined): Promise<{ user: User; session: Session } | null> {
  const raw = readCookie(header); if (!raw) return null;
  const session = await sessions.get(sha(raw)); if (!session) return null;
  if (session.expires < Date.now()) { await sessions.remove(session.id); return null; }
  const user = await users.get(session.userId); if (!user || !user.active) return null;
  return { user, session };
}
export async function destroySession(header: string | null) { const raw = readCookie(header); if (raw) await sessions.remove(sha(raw)); }

export class HttpError extends Error { constructor(public status: number, msg: string) { super(msg); } }
const eq = (a: string, b: string) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));

/** Server-side authentication + role + CSRF check. Every admin API calls this itself (not just middleware). */
export async function authorize(req: Request, roles: Role[]) {
  const ctx = await sessionFromCookie(req.headers.get("cookie"));
  if (!ctx) throw new HttpError(401, "unauthorized");
  if (!roles.includes(ctx.user.role)) throw new HttpError(403, "forbidden");
  if (!["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    const origin = req.headers.get("origin");
    if (!origin || new URL(origin).host !== req.headers.get("host")) throw new HttpError(403, "bad origin");
    if (!eq(req.headers.get("x-csrf-token") || "", ctx.session.csrf)) throw new HttpError(403, "bad csrf");
  }
  return ctx;
}
export function route<P = unknown>(roles: Role[], fn: (ctx: { user: User; session: Session }, req: Request, params: P) => Promise<Response>) {
  return async (req: Request, { params }: { params: Promise<P> }) => {
    try { return await fn(await authorize(req, roles), req, await params); }
    catch (e) {
      if (e instanceof HttpError) return Response.json({ error: e.message }, { status: e.status });
      if (e && typeof e === "object" && "issues" in e) return Response.json({ error: "invalid" }, { status: 400 });
      return Response.json({ error: "server_error" }, { status: 500 });
    }
  };
}
export const CMS: Role[] = ["admin", "editor"];
export const SALES: Role[] = ["admin", "sales"];
export const ADMIN: Role[] = ["admin"];
export const ALL: Role[] = ["admin", "editor", "sales"];
