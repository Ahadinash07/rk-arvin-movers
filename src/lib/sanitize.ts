/** Strip tags and control characters from CMS strings (content is only ever rendered as text, never as HTML). */
export function clean(s: string): string {
  return s.replace(/<[^>]*>?/g, "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").replace(/javascript:/gi, "");
}
export function cleanDeep<T>(v: T): T {
  if (typeof v === "string") return clean(v) as T;
  if (Array.isArray(v)) return v.map(cleanDeep) as T;
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, cleanDeep(x)])) as T;
  return v;
}
/** Structural check: candidate must have the same keys/types as the template; arrays hold same-typed items. */
export function sameShape(tpl: unknown, v: unknown, depth = 0): boolean {
  if (depth > 6) return false;
  if (typeof tpl === "string") return typeof v === "string" && v.length <= 4000;
  if (Array.isArray(tpl)) return Array.isArray(v) && v.length <= 200 && v.every((x) => sameShape(tpl[0], x, depth + 1));
  if (tpl && typeof tpl === "object") {
    if (!v || typeof v !== "object" || Array.isArray(v)) return false;
    const a = Object.keys(tpl), b = Object.keys(v);
    return a.length === b.length && a.every((k) => k in (v as object) && sameShape((tpl as Record<string, unknown>)[k], (v as Record<string, unknown>)[k], depth + 1));
  }
  return typeof tpl === typeof v;
}
/** Fill keys that exist in the template but are missing from a stored document (lets new copy fields appear without a manual migration). */
export function fillMissing<T>(tpl: T, v: unknown): T {
  if (tpl && typeof tpl === "object" && !Array.isArray(tpl)) {
    const src = (v && typeof v === "object" && !Array.isArray(v) ? v : {}) as Record<string, unknown>;
    return Object.fromEntries(Object.entries(tpl as Record<string, unknown>).map(([k, t]) => [k, k in src ? fillMissing(t, src[k]) : structuredClone(t)])) as T;
  }
  return (v === undefined ? tpl : v) as T;
}
