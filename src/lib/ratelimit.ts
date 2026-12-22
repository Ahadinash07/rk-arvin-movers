const hits = new Map<string, number[]>();
/** Sliding-window limiter (in-memory; use Redis behind multiple instances). Returns true when over the limit. */
export function limited(key: string, max = 5, windowMs = 10 * 60_000) {
  const now = Date.now();
  const arr = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  arr.push(now); hits.set(key, arr);
  if (hits.size > 10000) hits.clear();
  return arr.length > max;
}
export const clientIp = (req: Request) => req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
