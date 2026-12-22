import { NextResponse } from "next/server";
import { buildLeadSchema } from "@/lib/lead";
import { leads } from "@/lib/db";
import { clientIp, limited } from "@/lib/ratelimit";
import { verifyTurnstile } from "@/lib/turnstile";
import { getPublished } from "@/lib/site-doc";
import { notifyLead } from "@/lib/notify";
import { sendMetaLead } from "@/lib/capi";

const browserOf = (ua: string) => /edg\//i.test(ua) ? "Edge" : /chrome|crios/i.test(ua) ? "Chrome" : /firefox|fxios/i.test(ua) ? "Firefox" : /safari/i.test(ua) ? "Safari" : "Other";
export async function POST(req: Request) {
  const ip = clientIp(req);
  if (limited(`lead:${ip}`, 5, 10 * 60_000)) return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
  const origin = req.headers.get("origin");
  if (!origin || new URL(origin).host !== req.headers.get("host")) return NextResponse.json({ ok: false }, { status: 403 });
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  const doc = await getPublished();
  const parsed = buildLeadSchema(doc.settings.formFields).safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false, error: "invalid", fields: [...new Set(parsed.error.issues.map((i) => String(i.path[0])))] }, { status: 400 });
  const { website, turnstile, notes: requirements, ...data } = parsed.data;
  if (website) return NextResponse.json({ ok: true, eventId: data.eventId }); // honeypot filled: pretend success, store nothing
  if (!(await verifyTurnstile(turnstile, ip))) return NextResponse.json({ ok: false, error: "captcha" }, { status: 400 });
  const ua = req.headers.get("user-agent") || "";
  const norm = (p: string) => p.replace(/\D/g, "");
  const now = new Date().toISOString();
  const rec = await leads.createWith((all) => {
    const existing = all.find((l) => norm(String(l.phone)) === norm(String(data.phone))); // checked under the write lock, so concurrent submits are flagged correctly
    return {
      ...data, requirements, createdAt: now, status: "New", duplicate: !!existing, duplicateOf: existing?.id, owner: "", followUp: "", notes: [],
      device: /mobile|android|iphone/i.test(ua) ? "mobile" : /ipad|tablet/i.test(ua) ? "tablet" : "desktop", browser: browserOf(ua),
      activity: [{ at: now, by: "system", text: existing ? "Lead created (flagged as duplicate by phone)" : "Lead created" }],
    } as never;
  });
  const a = data.attribution as Record<string, string>;
  void notifyLead(doc.settings, rec);
  void sendMetaLead({ pixelId: doc.settings.tracking.metaPixel, eventId: data.eventId, phone: String(data.phone), url: data.landingUrl, fbc: a.fbc, fbp: a.fbp, ua, ip });
  return NextResponse.json({ ok: true, eventId: data.eventId });
}
