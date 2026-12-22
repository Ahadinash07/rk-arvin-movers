import { describe, it, expect, beforeAll } from "vitest";
import os from "os"; import path from "path"; import { promises as fs } from "fs";
import sharp from "sharp";
process.env.DATA_DIR = path.join(os.tmpdir(), `rk-test-${Date.now()}`);

describe("storage", () => {
  it("handles 60 concurrent writes without losing or corrupting data", async () => {
    const { JsonRepository } = await import("../src/lib/storage/json");
    const repo = new JsonRepository<{ id: string; n: number }>("conc");
    await Promise.all(Array.from({ length: 60 }, (_, n) => repo.create({ n })));
    const all = await repo.list();
    expect(all).toHaveLength(60);
    expect(new Set(all.map((x) => x.id)).size).toBe(60); // unique ids
    JSON.parse(await fs.readFile(path.join(process.env.DATA_DIR!, "conc.json"), "utf8")); // valid JSON on disk
    const leftovers = (await fs.readdir(process.env.DATA_DIR!)).filter((f) => f.endsWith(".tmp") || f.endsWith(".lock"));
    expect(leftovers).toEqual([]);
  });
  it("creates a daily backup", async () => {
    const { DATA_DIR, dailyBackup } = await import("../src/lib/storage/json");
    await dailyBackup();
    const days = await fs.readdir(path.join(DATA_DIR, "backups"));
    expect(days.length).toBeGreaterThan(0);
  });
});
describe("rbac", () => {
  it("enforces roles and CSRF on the server", async () => {
    const { users } = await import("../src/lib/db");
    const a = await import("../src/lib/auth");
    const mk = async (role: "admin" | "editor" | "sales") => { const u = await users.create({ email: `${role}@t.io`, name: role, role, hash: "x", totpEnabled: false, active: true, createdAt: "" }); const s = await a.createSession(u.id); return s; };
    const sales = await mk("sales"), editor = await mk("editor");
    const req = (s: { raw: string; csrf: string }, method = "GET", csrf = true) => new Request("http://x.test/api", { method, headers: { cookie: `${a.COOKIE}=${s.raw}`, host: "x.test", origin: "http://x.test", ...(csrf ? { "x-csrf-token": s.csrf } : {}) } });
    await expect(a.authorize(req(sales), a.CMS)).rejects.toMatchObject({ status: 403 });
    await expect(a.authorize(req(editor), a.SALES)).rejects.toMatchObject({ status: 403 });
    await expect(a.authorize(req(editor), a.ADMIN)).rejects.toMatchObject({ status: 403 });
    await expect(a.authorize(req(editor), a.CMS)).resolves.toBeTruthy();
    await expect(a.authorize(req(editor, "POST", false), a.CMS)).rejects.toMatchObject({ status: 403 });
    await expect(a.authorize(new Request("http://x.test/api"), a.CMS)).rejects.toMatchObject({ status: 401 });
  });
  it("hashes passwords with bcrypt", async () => {
    const a = await import("../src/lib/auth");
    const h = await a.hashPassword("correct horse 1234"); expect(h.startsWith("$2")).toBe(true);
    expect(await a.checkPassword("correct horse 1234", h)).toBe(true); expect(await a.checkPassword("nope", h)).toBe(false);
  });
});
describe("ssrf", () => {
  it("rejects unsafe webhook URLs", async () => {
    const { assertSafeWebhook } = await import("../src/lib/ssrf");
    for (const u of ["http://example.com/x", "https://localhost/x", "https://127.0.0.1/x", "https://10.0.0.5/x", "https://169.254.169.254/latest", "https://[::1]/x", "https://user:pw@example.com/", "https://example.com:8443/x", "ftp://example.com"]) await expect(assertSafeWebhook(u)).rejects.toThrow();
  });
});
describe("totp", () => {
  it("verifies current code and rejects wrong code", async () => {
    const t = await import("../src/lib/totp"); const s = t.newSecret();
    expect(t.verifyTotp(s, t.totp(s))).toBe(true); expect(t.verifyTotp(s, "000000") && t.totp(s) !== "000000").toBe(false);
  });
  it("matches the RFC 6238 test vector", async () => {
    const t = await import("../src/lib/totp"); // secret "12345678901234567890" in base32, T=59s -> 94287082 (8 digit) => last 6 = 287082
    expect(t.totp("GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ", 59_000)).toBe("287082");
  });
});
describe("sanitize", () => {
  it("strips tags and checks shape", async () => {
    const s = await import("../src/lib/sanitize");
    expect(s.clean('Hi <script>alert(1)</script><img src=x onerror=1>')).not.toMatch(/[<>]/);
    expect(s.sameShape({ a: "x", b: ["y"] }, { a: "1", b: ["2", "3"] })).toBe(true);
    expect(s.sameShape({ a: "x" }, { a: 1 })).toBe(false); expect(s.sameShape({ a: "x" }, { a: "1", evil: "2" })).toBe(false);
  });
});
describe("images", () => {
  it("converts to webp under 150KB and rejects svg", async () => {
    const { toWebp, MAX_BYTES } = await import("../src/lib/image");
    const noise = Buffer.alloc(2400 * 1600 * 3); for (let i = 0; i < noise.length; i++) noise[i] = (Math.random() * 256) | 0;
    const png = await sharp(noise, { raw: { width: 2400, height: 1600, channels: 3 } }).png().toBuffer();
    const out = await toWebp(png); expect(out.data.length).toBeLessThan(MAX_BYTES);
    expect((await sharp(out.data).metadata()).format).toBe("webp");
    await expect(toWebp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>1</script></svg>'))).rejects.toThrow();
  }, 120_000);
});
