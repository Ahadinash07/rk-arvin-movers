import type { Settings } from "./schemas";
export type PublicSettings = Omit<Settings, "webhookUrl" | "alertEmail">;
/** Settings safe to send to the browser (alert email and webhook URL never leave the server). */
export const publicSettings = (s: Settings): PublicSettings => { const { webhookUrl: _w, alertEmail: _a, ...rest } = s; return rest; };
