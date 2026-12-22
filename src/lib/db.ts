import { JsonRepository } from "./storage/json";
import type { Lead, Media, Session, User, SiteDoc } from "./schemas";
import { leadSchemaStored, mediaSchema, sessionSchema, userSchema } from "./schemas";
// One data-access point. To move to a real database, implement Repository<T> and swap these four lines.
export const leads = new JsonRepository<Lead>("leads", leadSchemaStored as never);
export const users = new JsonRepository<User>("users", userSchema);
export const sessions = new JsonRepository<Session>("sessions", sessionSchema);
export const media = new JsonRepository<Media>("media", mediaSchema);
export const versions = new JsonRepository<{ id: string; at: string; by: string; doc: SiteDoc }>("versions");
export const audit = new JsonRepository<{ id: string; at: string; by: string; action: string }>("audit");
export const logAudit = (by: string, action: string) => audit.create({ at: new Date().toISOString(), by, action }).catch(() => {});
