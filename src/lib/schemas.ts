import { z } from "zod";
import { FIELD_KEYS } from "./form-fields";
const str = (n: number) => z.string().max(n);
export const ROLES = ["admin", "editor", "sales"] as const;
export type Role = (typeof ROLES)[number];
export const STATUSES = ["New", "Contacted", "Qualified", "Won", "Lost", "Spam"] as const;
export type Status = (typeof STATUSES)[number];

export const userSchema = z.object({
  id: z.string(), email: z.string().email().max(200), name: str(100), role: z.enum(ROLES), hash: z.string(),
  totpSecret: z.string().optional(), totpEnabled: z.boolean().default(false), active: z.boolean().default(true), createdAt: z.string(),
});
export type User = z.infer<typeof userSchema>;

export const sessionSchema = z.object({ id: z.string(), userId: z.string(), csrf: z.string(), expires: z.number(), createdAt: z.number() });
export type Session = z.infer<typeof sessionSchema>;

export const leadSchemaStored = z.object({
  id: z.string(), createdAt: z.string(), status: z.enum(STATUSES), duplicate: z.boolean(), duplicateOf: z.string().optional(),
  owner: str(100).default(""), followUp: str(10).default(""),
  notes: z.array(z.object({ at: z.string(), by: str(100), text: str(2000) })).default([]),
  activity: z.array(z.object({ at: z.string(), by: str(100), text: str(300) })).default([]),
}).passthrough();
export type Lead = z.infer<typeof leadSchemaStored> & Record<string, any>;

export const mediaSchema = z.object({ id: z.string(), file: z.string(), width: z.number(), height: z.number(), bytes: z.number(), alt: z.object({ en: str(200), ms: str(200) }), createdAt: z.string() });
export type Media = z.infer<typeof mediaSchema>;

const phone = z.string().regex(/^\+?[0-9]{8,15}$/);
export const settingsSchema = z.object({
  name: str(100), legalName: str(100), address: str(300), phone, whatsapp: z.string().regex(/^[0-9]{8,15}$/),
  waMsg: z.object({ en: str(500), ms: str(500) }),
  webhookUrl: str(500).default(""), alertEmail: str(200).default(""),
  tracking: z.object({ gtm: z.string().regex(/^(GTM-[A-Z0-9]+)?$/), ga4: z.string().regex(/^(G-[A-Z0-9]+)?$/), adsId: z.string().regex(/^(AW-[0-9]+)?$/), adsLabel: z.string().regex(/^[\w-]{0,40}$/), metaPixel: z.string().regex(/^[0-9]{0,20}$/), gsc: z.string().regex(/^[\w-]{0,100}$/), turnstileSiteKey: z.string().regex(/^[\w-]{0,60}$/) }),
  formFields: z.object(Object.fromEntries(FIELD_KEYS.map((k) => [k, z.object({ enabled: z.boolean(), required: z.boolean() })])) as Record<(typeof FIELD_KEYS)[number], z.ZodObject<{ enabled: z.ZodBoolean; required: z.ZodBoolean }>>).optional(),
  images: z.object({ heroDesktop: str(60), heroMobile: str(60), vehicles: z.array(str(60)).length(4), about: str(60).optional(), areas: str(60).optional(), cta: str(60).optional() }),
});
export type Settings = z.infer<typeof settingsSchema>;
export const GALLERY_CATS = ["moving", "packing", "vehicles", "office"] as const;
export type GalleryCat = (typeof GALLERY_CATS)[number];
export const galleryItemSchema = z.object({
  id: str(60),
  mediaId: str(60),
  category: z.enum(GALLERY_CATS).default("moving"),
  title: z.object({ en: str(120), ms: str(120) }),
  caption: z.object({ en: str(300), ms: str(300) }).optional(),
});
export type GalleryItem = z.infer<typeof galleryItemSchema>;
export const SECTION_IDS = ["hero", "about", "services", "vehicles", "gallery", "areas", "steps", "testimonials", "contact", "faq", "final"] as const;
export const siteDocSchema = z.object({
  settings: settingsSchema,
  sections: z.array(z.object({ id: z.enum(SECTION_IDS), visible: z.boolean() })).length(SECTION_IDS.length),
  texts: z.object({ en: z.any(), ms: z.any() }),
  testimonials: z.array(z.object({ id: str(60), name: str(100), location: str(100), en: str(600), ms: str(600) })).max(50),
  gallery: z.array(galleryItemSchema).max(30).default([]),
  headlines: z.array(z.object({ key: z.string().regex(/^[a-z0-9-]{1,40}$/), en: str(200), ms: str(200) })).max(30),
});
export type SiteDoc = z.infer<typeof siteDocSchema>;
