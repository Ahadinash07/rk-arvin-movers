import { z } from "zod";
import { DEFAULT_FORM_CFG, mergeCfg, type FormCfg } from "./form-fields";
const t = (max: number) => z.string().trim().max(max);
/** Builds the validation schema from the admin's field configuration. Used identically in the browser and on the server. */
export function buildLeadSchema(cfgIn?: Partial<FormCfg> | null) {
  const cfg = mergeCfg(cfgIn);
  const hidden = (empty: unknown) => z.any().optional().transform(() => empty);
  const f = <T extends z.ZodType>(k: keyof FormCfg, rule: T, empty: unknown) =>
    !cfg[k].enabled ? hidden(empty) : cfg[k].required ? rule : z.any().optional().transform((v) => (v == null ? "" : v)).pipe(z.union([z.literal(""), rule]));
  return z.object({
    name: f("name", t(100).min(2), ""),
    phone: f("phone", t(20).regex(/^\+?[0-9][0-9\s-]{7,16}$/), ""),
    pickup: f("pickup", t(200).min(2), ""),
    destination: f("destination", t(200).min(2), ""),
    date: f("date", t(10).regex(/^\d{4}-\d{2}-\d{2}$/), ""),
    property: f("property", z.enum(["House", "Apartment", "Condominium", "Office"]), ""),
    lorry: f("lorry", z.enum(["1 Ton", "3 Ton", "5 Ton", "Box Truck", "Not Sure"]), ""),
    helpers: !cfg.helpers.enabled ? hidden(0) : cfg.helpers.required ? z.coerce.number().int().min(0).max(20) : z.any().optional().transform((v) => (v === "" || v == null ? 0 : v)).pipe(z.coerce.number().int().min(0).max(20)),
    notes: !cfg.notes.enabled ? hidden("") : cfg.notes.required ? t(1000).min(2) : t(1000).optional().default(""),
    consent: z.literal(true),
    lang: z.enum(["en", "ms"]),
    eventId: t(64).min(8),
    website: t(200).optional().default(""), // honeypot
    turnstile: t(2100).optional().default(""),
    headline: t(40).optional().default(""),
    attribution: z.record(z.string().max(40), z.string().max(300)).optional().default({}),
    first: z.record(z.string().max(40), z.string().max(300)).optional().default({}),
    landingUrl: t(500).optional().default(""),
    referrer: t(500).optional().default(""),
  });
}
export const leadSchema = buildLeadSchema(DEFAULT_FORM_CFG);
export type LeadInput = z.infer<typeof leadSchema>;
