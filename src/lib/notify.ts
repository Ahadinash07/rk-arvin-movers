import nodemailer from "nodemailer";
import { assertSafeWebhook } from "./ssrf";
import type { Settings } from "./schemas";
export async function notifyLead(s: Settings, lead: Record<string, unknown>) {
  const text = `New lead\nName: ${lead.name}\nPhone: ${lead.phone}\nFrom: ${lead.pickup}\nTo: ${lead.destination}\nDate: ${lead.date}\nLorry: ${lead.lorry}\nDuplicate: ${lead.duplicate}`;
  const jobs: Promise<unknown>[] = [];
  if (s.alertEmail && process.env.SMTP_URL) {
    jobs.push(nodemailer.createTransport(process.env.SMTP_URL).sendMail({ from: process.env.MAIL_FROM || s.alertEmail, to: s.alertEmail, subject: "New moving enquiry", text }));
  }
  if (s.webhookUrl) {
    jobs.push(assertSafeWebhook(s.webhookUrl).then((u) => fetch(u, { method: "POST", redirect: "manual", headers: { "content-type": "application/json" }, body: JSON.stringify({ text, leadId: lead.id }), signal: AbortSignal.timeout(5000) })));
  }
  await Promise.allSettled(jobs);
}
