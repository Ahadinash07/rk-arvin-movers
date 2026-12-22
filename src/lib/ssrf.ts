import dns from "dns/promises";
import net from "net";
function privateIp(ip: string): boolean {
  if (net.isIPv6(ip)) { const l = ip.toLowerCase(); return l === "::1" || l === "::" || l.startsWith("fc") || l.startsWith("fd") || l.startsWith("fe80") || l.startsWith("::ffff:127.") || l.startsWith("::ffff:10.") || l.startsWith("::ffff:192.168.") || l.startsWith("::ffff:169.254."); }
  const [a, b] = ip.split(".").map(Number);
  return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
}
/** Throws unless the URL is https, has no credentials, and resolves only to public addresses. */
export async function assertSafeWebhook(raw: string): Promise<URL> {
  let u: URL; try { u = new URL(raw); } catch { throw new Error("invalid url"); }
  if (u.protocol !== "https:") throw new Error("https only");
  if (u.username || u.password) throw new Error("credentials not allowed");
  if (u.port && u.port !== "443") throw new Error("port not allowed");
  const host = u.hostname.replace(/^\[|\]$/g, "");
  if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) throw new Error("private host");
  const addrs = net.isIP(host) ? [{ address: host }] : await dns.lookup(host, { all: true });
  if (!addrs.length || addrs.some((a) => privateIp(a.address))) throw new Error("private address");
  return u;
}
export const _privateIp = privateIp;
