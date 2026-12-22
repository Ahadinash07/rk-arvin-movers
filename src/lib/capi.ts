import crypto from "crypto";
const h = (v: string) => crypto.createHash("sha256").update(v.trim().toLowerCase()).digest("hex");
/** Meta Conversions API. Uses the same event_id as the browser pixel so Meta deduplicates. Token stays in env. */
export async function sendMetaLead(o: { pixelId: string; eventId: string; phone: string; url: string; fbc?: string; fbp?: string; ua?: string; ip?: string }) {
  const token = process.env.META_CAPI_TOKEN;
  if (!token || !o.pixelId) return;
  const body = { data: [{ event_name: "Lead", event_time: Math.floor(Date.now() / 1000), event_id: o.eventId, action_source: "website", event_source_url: o.url,
    user_data: { ph: [h(o.phone.replace(/\D/g, ""))], fbc: o.fbc || undefined, fbp: o.fbp || undefined, client_user_agent: o.ua, client_ip_address: o.ip } }],
    test_event_code: process.env.META_TEST_EVENT_CODE || undefined };
  await fetch(`https://graph.facebook.com/v21.0/${o.pixelId}/events?access_token=${encodeURIComponent(token)}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(5000) }).catch(() => {});
}
