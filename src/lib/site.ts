import type { Settings } from "./schemas";
export type Lang = "en" | "ms";
export const SITE = { url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "") };
export const DEFAULT_WA_MSG: Record<Lang, string> = {
  en: "Hello RK ARVIN MOVERS, I am looking for house moving services. I would like to get a free instant quotation. Please contact me.",
  ms: "Hai RK ARVIN MOVERS, saya ingin mendapatkan perkhidmatan pindah rumah dan sebut harga percuma. Sila hubungi saya.",
};
export const PATHS = {
  home: { en: "/", ms: "/ms" },
  privacy: { en: "/privacy-policy", ms: "/ms/dasar-privasi" },
  thanks: { en: "/thank-you", ms: "/ms/terima-kasih" },
} as const;
export const links = (s: Pick<Settings, "phone" | "whatsapp" | "waMsg">, lang: Lang) => ({
  tel: `tel:${s.phone}`,
  wa: (text?: string) => `https://wa.me/${s.whatsapp}?text=${encodeURIComponent(text ?? s.waMsg[lang])}`,
});
