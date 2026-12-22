import { test, expect, type Page, type APIRequestContext } from "@playwright/test";
import sharp from "sharp";

const SIZES = [[320, 640], [360, 740], [390, 844], [430, 932], [768, 1024], [820, 1180], [1024, 768], [1280, 800], [1440, 900], [1920, 1080], [2560, 1440], [3840, 2160], [844, 390], [932, 430]];
let ipn = 0;
const ip = () => ({ "x-forwarded-for": `10.1.${(ipn >> 8) & 255}.${ipn++ & 255}` });

async function fillForm(page: Page, name = "Test Mover") {
  await page.fill('input[name="name"]', name); await page.fill('input[name="phone"]', "+60123456789");
  await page.fill('input[name="pickup"]', "Puchong"); await page.fill('input[name="destination"]', "Cheras");
  await page.fill('input[name="date"]', "2030-01-10"); await page.check('input[name="consent"]');
}

for (const lang of ["/", "/ms"]) for (const [w, h] of SIZES) {
  test(`layout ${lang} @${w}x${h}: no horizontal scroll, tap targets, key buttons`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await page.goto(lang);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    await expect(page.locator("h1")).toBeVisible();
    if (w >= 768) await expect(page.locator('header a[href^="tel:"]')).toBeVisible();
    const small = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>("header a, header summary, .btn, footer a, main summary")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && (r.height < 43.5 || r.width < 43.5) && !e.closest("[hidden]"); }).map((e) => `${e.tagName}:${e.textContent?.trim().slice(0, 20)}:${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`));
    expect(small).toEqual([]);
    if (w < 768) await expect(page.locator('div.fixed a[href^="tel:"]')).toBeVisible();
  });
}

test("language toggle keeps pages and hreflang is present", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('link[rel="alternate"][hreflang="ms"]')).toHaveCount(1);
  await page.locator('header a[hreflang="ms"]').click();
  await expect(page).toHaveURL(/\/ms$/); await expect(page.locator("html")).toHaveAttribute("lang", "ms");
  await page.goto("/privacy-policy"); await page.locator('header a[hreflang="ms"]').click(); await expect(page).toHaveURL(/dasar-privasi/);
  await page.locator('header a[hreflang="en"]').click(); await expect(page).toHaveURL(/privacy-policy$/);
});

test("contact links are correct", async ({ page }) => {
  await page.goto("/");
  expect(await page.locator('a[href="tel:+60122633148"]').count()).toBeGreaterThan(3);
  const wa = await page.locator('a[href^="https://wa.me/60122633148"]').count(); expect(wa).toBeGreaterThan(8);
  expect(await page.locator('a[href^="https://wa.me/"]:not([href^="https://wa.me/60122633148"])').count()).toBe(0);
});

test("form validation, single submit, thank-you, lead saved with tracking", async ({ page, request }) => {
  await page.goto("/?utm_source=google&utm_campaign=jan&gclid=G123&custom_x=hello");
  await page.getByRole("button", { name: "Accept" }).click();
  await page.reload(); // second touch with different params
  await page.goto("/?utm_source=facebook&fbclid=F9&utm_campaign=feb");
  await page.locator('input[name="name"]').scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "GET MY FREE QUOTE" }).click();
  await expect(page.locator("#form-status")).toContainText("check");
  await expect(page.locator('input[name="name"]')).toHaveAttribute("aria-invalid", "true");
  await fillForm(page);
  let posts = 0; page.on("request", (r) => r.url().endsWith("/api/lead") && posts++);
  const events: string[] = [];
  await page.exposeFunction("rkLog", (e: string) => events.push(e));
  await page.evaluate(() => { const dl = (window.dataLayer = window.dataLayer || []); const o = dl.push.bind(dl); dl.push = (...a: any[]) => { a.forEach((x) => x?.event && (window as any).rkLog(x.event)); return o(...a); }; });
  const btn = page.getByRole("button", { name: "GET MY FREE QUOTE" });
  await btn.dblclick();
  await expect(page).toHaveURL(/thank-you$/);
  expect(posts).toBe(1);
  expect(events.filter((e) => e === "generate_lead")).toHaveLength(1);
  await expect(page.locator('a[href^="https://wa.me/60122633148"]').first()).toBeVisible();
  // check stored via admin API
  const cookie = await adminLogin(request);
  const res = await request.get("/api/admin/leads?q=Test+Mover", { headers: cookie.h });
  const body = await res.json(); expect(body.total).toBeGreaterThan(0);
  const lead = body.rows[0];
  expect(lead.attribution.utm_source).toBe("facebook"); expect(lead.attribution.fbclid).toBe("F9");
  expect(lead.first.gclid).toBe("G123"); expect(lead.first.x_custom_x).toBe("hello");
  expect(lead.landingUrl).toContain("fbclid=F9"); expect(lead.device).toBe("desktop"); expect(lead.status).toBe("New");
});

test("no tracking storage before consent", async ({ page }) => {
  await page.goto("/?utm_source=google&gclid=ABC");
  expect(await page.evaluate(() => localStorage.getItem("rk_first"))).toBeNull();
  await page.getByRole("button", { name: "Accept" }).click();
  expect(await page.evaluate(() => localStorage.getItem("rk_first"))).toContain("gclid");
});

test("honeypot silently drops, rate limit triggers, invalid rejected", async ({ request }) => {
  const base = { name: "Bot", phone: "+60123456780", pickup: "aa", destination: "bb", date: "2030-01-10", property: "House", lorry: "1 Ton", helpers: 1, consent: true, lang: "en", eventId: "evt-12345678" };
  const h = { origin: "http://localhost:3210" };
  const r1 = await request.post("/api/lead", { data: { ...base, website: "http://spam" }, headers: { ...h, ...ip() } }); expect((await r1.json()).ok).toBe(true);
  const bad = await request.post("/api/lead", { data: { ...base, consent: false }, headers: { ...h, ...ip() } }); expect(bad.status()).toBe(400);
  const noOrigin = await request.post("/api/lead", { data: base, headers: ip() }); expect(noOrigin.status()).toBe(403);
  const same = { ...h, "x-forwarded-for": "9.9.9.9" }; let last = 0;
  for (let i = 0; i < 7; i++) last = (await request.post("/api/lead", { data: { ...base, consent: false }, headers: same })).status();
  expect(last).toBe(429);
});

test("concurrent lead submissions are all stored and duplicates are flagged", async ({ request }) => {
  const mk = (i: number) => ({ name: `Conc ${i}`, phone: i % 2 ? "+60111111111" : `+6019${String(1000000 + i)}`, pickup: "Puchong", destination: "Cheras", date: "2030-01-10", property: "House", lorry: "1 Ton", helpers: 1, consent: true, lang: "ms", eventId: `conc-evt-${i}-xx` });
  const rs = await Promise.all(Array.from({ length: 24 }, (_, i) => request.post("/api/lead", { data: mk(i), headers: { origin: "http://localhost:3210", ...ip() } })));
  expect(rs.every((r) => r.ok())).toBe(true);
  const c = await adminLogin(request);
  const list = await (await request.get("/api/admin/leads?q=Conc&pageSize=100", { headers: c.h })).json();
  expect(list.total).toBe(24);
  expect(list.rows.some((r: any) => r.duplicate)).toBe(true);
});

const sessions = new Map<string, any>();
async function adminLogin(request: APIRequestContext, email = "admin@test.local", password = "Test-Password-123") {
  if (sessions.has(email)) return sessions.get(email);
  const r = await request.post("/api/auth/login", { data: { email, password }, headers: { origin: "http://localhost:3210", ...ip() } });
  expect(r.ok()).toBe(true);
  const raw = /rk_sid=([^;]+)/.exec(r.headers()["set-cookie"])![1];
  const page = await (await request.get("/admin", { headers: { cookie: `rk_sid=${raw}` } })).text();
  const csrf = /"csrf":"([^"\\]+)"|csrf\\":\\"([^"\\]+)\\"/.exec(page); const token = csrf ? (csrf[1] || csrf[2]) : "";
  const out = { raw, csrf: token, h: { cookie: `rk_sid=${raw}`, origin: "http://localhost:3210", "x-csrf-token": token, host: "localhost:3210" } };
  sessions.set(email, out); return out;
}

test("auth: wrong password, admin redirect, rate limit, cookie flags", async ({ page, request, playwright }) => {
  await page.goto("/admin"); await expect(page).toHaveURL(/admin\/login/);
  const r = await request.post("/api/auth/login", { data: { email: "admin@test.local", password: "wrong-password-1" }, headers: { origin: "http://localhost:3210", ...ip() } }); expect(r.status()).toBe(401);
  let st = 0; for (let i = 0; i < 12; i++) st = (await request.post("/api/auth/login", { data: { email: "nobody@test.local", password: "wrong-password-1" }, headers: { origin: "http://localhost:3210", ...ip() } })).status();
  expect(st).toBe(429);
  const ok = await request.post("/api/auth/login", { data: { email: "admin@test.local", password: "Test-Password-123" }, headers: { origin: "http://localhost:3210", ...ip() } });
  const sc = ok.headers()["set-cookie"]; expect(sc).toContain("HttpOnly"); expect(sc).toContain("SameSite=Strict");
  const nocsrf = await request.put("/api/admin/content", { data: {}, headers: { cookie: sc.split(";")[0], origin: "http://localhost:3210" } }); expect(nocsrf.status()).toBe(403);
  const anon = await playwright.request.newContext({ baseURL: "http://localhost:3210" });
  expect((await anon.get("/api/admin/leads")).status()).toBe(401);
});

test("permissions: sales cannot touch content; editor cannot read leads or users", async ({ request }) => {
  const a = await adminLogin(request);
  for (const [role, email] of [["sales", "sales@test.local"], ["editor", "editor@test.local"]]) {
    const r = await request.post("/api/admin/users", { data: { name: role, email, role, password: "Another-Pass-1234" }, headers: a.h }); expect([200, 409]).toContain(r.status());
  }
  const s = await adminLogin(request, "sales@test.local", "Another-Pass-1234"); const e = await adminLogin(request, "editor@test.local", "Another-Pass-1234");
  expect((await request.get("/api/admin/content", { headers: s.h })).status()).toBe(403);
  expect((await request.get("/api/admin/leads", { headers: s.h })).status()).toBe(200);
  expect((await request.post("/api/admin/leads/erase", { data: { phone: "+60123456789" }, headers: s.h })).status()).toBe(403);
  expect((await request.post("/api/admin/leads/bulk", { data: { ids: ["x"], action: "delete" }, headers: s.h })).status()).toBe(403);
  expect((await request.get("/api/admin/leads", { headers: e.h })).status()).toBe(403);
  expect((await request.get("/api/admin/users", { headers: e.h })).status()).toBe(403);
  expect((await request.get("/api/admin/content", { headers: e.h })).status()).toBe(200);
  const cur = (await (await request.get("/api/admin/content", { headers: e.h })).json()).draft;
  const tampered = { ...cur, settings: { ...cur.settings, phone: "+60100000000" } };
  expect((await request.put("/api/admin/content", { data: { doc: tampered }, headers: e.h })).status()).toBe(403); // settings are admin-only
});

test("CMS: edit, draft not live, publish goes live without rebuild, versions + restore, headline param", async ({ request, page }) => {
  const a = await adminLogin(request);
  const cur = (await (await request.get("/api/admin/content", { headers: a.h })).json()).draft;
  const doc = structuredClone(cur);
  doc.texts.en.hero.h1 = "E2E Edited Headline <script>alert(1)</script>";
  doc.headlines = [{ key: "promo-a", en: "Promo A headline", ms: "Tajuk Promo A" }];
  const mod = structuredClone(doc); mod.sections = [...mod.sections].reverse().map((s: any, i: number) => ({ ...s, visible: true })); // not applied; check ordering separately below
  expect((await request.put("/api/admin/content", { data: { doc }, headers: a.h })).status()).toBe(200);
  await page.goto("/"); await expect(page.locator("h1")).not.toContainText("E2E Edited"); // still draft
  expect((await request.post("/api/admin/content/publish", { headers: a.h })).status()).toBe(200);
  await page.goto("/"); await expect(page.locator("h1")).toContainText("E2E Edited Headline"); expect(await page.locator("h1").innerHTML()).not.toContain("<script");
  await page.goto("/?h=promo-a"); await expect(page.locator("h1")).toHaveText("Promo A headline");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await page.goto("/?h=not-approved"); await expect(page.locator("h1")).toContainText("E2E Edited"); expect(await page.locator('meta[name="robots"]').count()).toBe(0);
  await page.goto("/ms?h=promo-a"); await expect(page.locator("h1")).toHaveText("Tajuk Promo A");
  // reorder + hide: move FAQ first, hide steps
  const d2 = structuredClone(doc); const faq = d2.sections.findIndex((s: any) => s.id === "faq"); const [f] = d2.sections.splice(faq, 1); d2.sections.splice(1, 0, f); d2.sections.find((s: any) => s.id === "steps").visible = false;
  await request.put("/api/admin/content", { data: { doc: d2 }, headers: a.h }); await request.post("/api/admin/content/publish", { headers: a.h });
  await page.goto("/"); await expect(page.getByRole("heading", { name: "Moving Made Simple in 5 Easy Steps." })).toHaveCount(0);
  const ys = await page.evaluate(() => { const y = (t: string) => [...document.querySelectorAll("h2")].find((h) => h.textContent?.includes(t))?.getBoundingClientRect().top ?? -1; return [y("Frequently Asked"), y("Your Reliable Partner")]; });
  expect(ys[0]).toBeLessThan(ys[1]);
  // invalid structure rejected, versions list, restore
  const bad = structuredClone(doc); delete bad.texts.en.hero; expect((await request.put("/api/admin/content", { data: { doc: bad }, headers: a.h })).status()).toBe(400);
  const vers = await (await request.get("/api/admin/content/versions", { headers: a.h })).json(); expect(vers.length).toBeGreaterThanOrEqual(2);
  const oldest = vers[vers.length - 1];
  expect((await request.post("/api/admin/content/versions", { data: { id: oldest.id }, headers: a.h })).status()).toBe(200);
  const restored = (await (await request.get("/api/admin/content", { headers: a.h })).json()).draft; expect(restored.texts.en.hero.h1).toContain("E2E Edited");
});

test("media: upload converts to webp < 150KB, rejects svg and spoofed types", async ({ request }) => {
  const a = await adminLogin(request);
  const raw = Buffer.alloc(1800 * 1200 * 3); for (let i = 0; i < raw.length; i++) raw[i] = (Math.random() * 256) | 0;
  const big = await sharp(raw, { raw: { width: 1800, height: 1200, channels: 3 } }).png().toBuffer();
  const up = await request.post("/api/admin/media", { headers: { cookie: a.h.cookie, origin: a.h.origin, "x-csrf-token": a.csrf }, multipart: { alt: "Test lorry", file: { name: "../../evil.png", mimeType: "image/png", buffer: big } } });
  expect(up.status()).toBe(200); const m = await up.json();
  expect(m.bytes).toBeLessThan(150 * 1024); expect(m.file).toMatch(/^[a-f0-9]{32}\.webp$/);
  const img = await request.get(`/media/${m.file}`); expect(img.headers()["content-type"]).toBe("image/webp"); expect((await img.body()).length).toBeLessThan(150 * 1024);
  const svg = await request.post("/api/admin/media", { headers: { cookie: a.h.cookie, origin: a.h.origin, "x-csrf-token": a.csrf }, multipart: { file: { name: "a.png", mimeType: "image/png", buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>') } } });
  expect(svg.status()).toBe(400);
  expect((await request.get("/media/..%2f..%2fpackage.json")).status()).toBe(404);
  expect((await request.get("/media/../data/leads.json")).status()).toBe(404);
});

test("CRM: update lead, notes, bulk, CSV formula injection blocked, erasure", async ({ request }) => {
  const a = await adminLogin(request);
  await request.post("/api/lead", { data: { name: "=HYPERLINK(\"http://evil\")", phone: "+60177777777", pickup: "+SUM(1)", destination: "@cmd", date: "2030-01-10", property: "House", lorry: "1 Ton", helpers: 1, consent: true, lang: "en", eventId: "crm-evt-12345" }, headers: { origin: "http://localhost:3210", ...ip() } });
  const l = (await (await request.get("/api/admin/leads?q=7777777", { headers: a.h })).json()).rows[0];
  const p = await (await request.patch(`/api/admin/leads/${l.id}`, { data: { status: "Qualified", owner: "Siti", followUp: "2030-01-05", note: "Called customer" }, headers: a.h })).json();
  expect(p.status).toBe("Qualified"); expect(p.notes).toHaveLength(1); expect(p.activity.length).toBeGreaterThanOrEqual(4);
  expect((await request.post("/api/admin/leads/bulk", { data: { ids: [l.id], action: "status", value: "Won" }, headers: a.h })).ok()).toBe(true);
  const csv = await (await request.get("/api/admin/leads/export?q=7777777", { headers: a.h })).text();
  expect(csv).toContain(`"'=HYPERLINK`); expect(csv).toContain(`"'+SUM(1)"`); expect(csv).toContain(`"'@cmd"`); expect(csv).not.toMatch(/,"=HYPERLINK/);
  const stats = await (await request.get("/api/admin/stats", { headers: a.h })).json(); expect(stats.today).toBeGreaterThan(0); expect(stats.bySource.length).toBeGreaterThan(0);
  const er = await (await request.post("/api/admin/leads/erase", { data: { phone: "+60177777777" }, headers: a.h })).json(); expect(er.n).toBe(1);
  expect((await (await request.get("/api/admin/leads?q=7777777", { headers: a.h })).json()).total).toBe(0);
});

for (const [w, h] of [[360, 740], [768, 1024], [1440, 900]]) test(`admin UI works @${w}`, async ({ page }) => {
  await page.setViewportSize({ width: w, height: h });
  await page.goto("/admin/login"); await page.fill('input[name="email"]', "admin@test.local"); await page.fill('input[name="password"]', "Test-Password-123"); await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/); await expect(page.getByText("Today")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  await page.getByRole("button", { name: "Leads" }).click(); await expect(page.getByRole("heading", { name: /Leads \(/ })).toBeVisible();
  await page.getByRole("button", { name: "Content" }).click(); await expect(page.getByText("Landing page content")).toBeVisible();
  await page.getByRole("button", { name: "Media" }).click(); await expect(page.getByText("Upload image")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});

test("security headers, noindex and thank-you robots", async ({ request, page }) => {
  const r = await request.get("/"); const h = r.headers();
  expect(h["content-security-policy"]).toContain("frame-ancestors 'none'"); expect(h["x-content-type-options"]).toBe("nosniff"); expect(h["x-frame-options"]).toBe("DENY");
  expect((await request.get("/admin/login")).headers()["x-robots-tag"]).toContain("noindex");
  await page.goto("/thank-you"); await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  expect(await (await request.get("/sitemap.xml")).text()).toContain("hreflang"); expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /api/");
});

test("scroll depth events fire", async ({ page }) => {
  await page.goto("/"); const ev: string[] = []; await page.exposeFunction("rkS", (e: string) => ev.push(e));
  await page.evaluate(() => { const dl = window.dataLayer; const o = dl.push.bind(dl); dl.push = (...a: any[]) => { a.forEach((x) => x?.event === "scroll_depth" && (window as any).rkS(String(x.percent))); return o(...a); }; });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await page.waitForTimeout(500);
  expect(ev).toEqual(expect.arrayContaining(["25", "50", "75", "90"]));
});

test("configurable form: hidden/optional/required fields are honoured by the page and the server", async ({ request, page }) => {
  const a = await adminLogin(request);
  const base = (await (await request.get("/api/admin/content", { headers: a.h })).json()).draft;
  const put = (settings: any) => request.put("/api/admin/content", { data: { doc: { ...base, settings: { ...base.settings, ...settings } } }, headers: a.h });
  // name/phone can never be switched off
  const ff = (o: any) => Object.fromEntries(["name", "phone", "pickup", "destination", "date", "property", "lorry", "helpers", "notes"].map((k) => [k, { enabled: true, required: k !== "notes", ...(o[k] || {}) }]));
  expect((await put({ formFields: ff({ phone: { enabled: false, required: false } }) })).status()).toBe(400);
  expect((await put({ formFields: ff({ destination: { enabled: false, required: false }, date: { enabled: false, required: false }, property: { enabled: false, required: false }, helpers: { enabled: false, required: false }, pickup: { required: false }, lorry: { required: false }, notes: { required: true } }) })).status()).toBe(200);
  expect((await request.post("/api/admin/content/publish", { headers: a.h })).status()).toBe(200);
  await page.goto("/");
  for (const n of ["destination", "date", "property", "helpers"]) await expect(page.locator(`[name="${n}"]`)).toHaveCount(0);
  for (const n of ["name", "phone", "pickup", "lorry", "notes"]) await expect(page.locator(`[name="${n}"]`)).toHaveCount(1);
  // server enforces too: notes now required, destination ignored
  const lead = { name: "Cfg Person", phone: "+60166666666", consent: true, lang: "en", eventId: "cfg-evt-12345", destination: "SHOULD-BE-IGNORED" };
  const h = { origin: "http://localhost:3210", ...ip() };
  expect((await request.post("/api/lead", { data: lead, headers: h })).status()).toBe(400);
  // browser: fill only what is shown, submit
  await page.fill('input[name="name"]', "Cfg Person"); await page.fill('input[name="phone"]', "+60166666666"); await page.fill('textarea[name="notes"]', "Two floors, no lift"); await page.check('input[name="consent"]');
  await page.getByRole("button", { name: "GET MY FREE QUOTE" }).click(); await expect(page).toHaveURL(/thank-you$/);
  const saved = (await (await request.get("/api/admin/leads?q=6666666", { headers: a.h })).json()).rows[0];
  expect(saved.requirements).toBe("Two floors, no lift"); expect(saved.destination).toBe(""); expect(saved.pickup).toBe("");
  // restore the original form
  expect((await request.put("/api/admin/content", { data: { doc: base }, headers: a.h })).status()).toBe(200);
  await request.post("/api/admin/content/publish", { headers: a.h });
  await page.goto("/"); await expect(page.locator('[name="destination"]')).toHaveCount(1);
});

test("admin UI: quote form field settings panel", async ({ page }) => {
  await page.goto("/admin/login"); await page.fill('input[name="email"]', "admin@test.local"); await page.fill('input[name="password"]', "Test-Password-123"); await page.getByRole("button", { name: "Sign in" }).click();
  await page.getByRole("button", { name: "Content" }).click(); await page.getByRole("button", { name: "Quote form fields" }).click();
  await expect(page.getByLabel("Show Full name")).toBeDisabled(); await expect(page.getByLabel("Show Pickup location")).toBeEnabled();
  await page.getByLabel("Show Moving date").uncheck(); await expect(page.getByLabel("Moving date required")).toBeDisabled();
  await page.getByRole("button", { name: "Save draft" }).click(); await expect(page.getByText("Draft saved")).toBeVisible();
  await page.getByLabel("Show Moving date").check(); await page.getByRole("button", { name: "Save draft" }).click(); await expect(page.getByText("Draft saved")).toBeVisible();
});

test("2FA: QR code renders, enabling requires a valid code, login then requires the code", async ({ request, page, playwright }) => {
  const { totp } = await import("../../src/lib/totp");
  const a = await adminLogin(request);
  for (const [email, role] of [["qr-ui@test.local", "editor"], ["twofa@test.local", "editor"]]) await request.post("/api/admin/users", { data: { name: role, email, role, password: "Another-Pass-1234" }, headers: a.h });
  // UI: QR image actually loads
  await page.goto("/admin/login"); await page.fill('input[name="email"]', "qr-ui@test.local"); await page.fill('input[name="password"]', "Another-Pass-1234"); await page.getByRole("button", { name: "Sign in" }).click();
  await page.getByRole("button", { name: "My account" }).click(); await page.getByRole("button", { name: "Set up 2FA" }).click();
  const qr = page.getByRole("img", { name: /QR code/ }); await expect(qr).toBeVisible();
  expect(await qr.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 100)).toBe(true);
  // API flow
  const ctx = await playwright.request.newContext({ baseURL: "http://localhost:3210" });
  const origin = "http://localhost:3210";
  const login = async (body: object) => ctx.post("/api/auth/login", { data: { email: "twofa@test.local", password: "Another-Pass-1234", ...body }, headers: { origin, ...ip() } });
  const l1 = await login({}); expect(l1.ok()).toBe(true);
  const sid = /rk_sid=([^;]+)/.exec(l1.headers()["set-cookie"])![1];
  const html = await (await ctx.get("/admin", { headers: { cookie: `rk_sid=${sid}` } })).text();
  const csrf = (/csrf\\?":\\?"([^"\\]+)/.exec(html) || [])[1]; expect(csrf).toBeTruthy();
  const h = { cookie: `rk_sid=${sid}`, origin, "x-csrf-token": csrf };
  const setup = await (await ctx.post("/api/admin/account", { data: { action: "2fa-setup" }, headers: h })).json();
  expect(setup.qr).toMatch(/^data:image\/png;base64,/); expect(setup.secret).toMatch(/^[A-Z2-7]{32}$/);
  expect((await ctx.post("/api/admin/account", { data: { action: "2fa-enable", code: "000000" }, headers: h })).status()).toBe(400);
  expect((await ctx.post("/api/admin/account", { data: { action: "2fa-enable", code: totp(setup.secret) }, headers: h })).status()).toBe(200);
  const anon = await playwright.request.newContext({ baseURL: origin });
  const post = (body: object) => anon.post("/api/auth/login", { data: { email: "twofa@test.local", password: "Another-Pass-1234", ...body }, headers: { origin, ...ip() } });
  const no = await post({}); expect(no.status()).toBe(401); expect((await no.json()).need2fa).toBe(true);
  expect((await post({ code: "000000" })).status()).toBe(401);
  expect((await post({ code: totp(setup.secret) })).status()).toBe(200);
});

test("admin live preview can be framed by the admin page only", async ({ page, request }) => {
  const r = await request.get("/"); expect(r.headers()["x-frame-options"]).toBe("DENY");
  await page.goto("/admin/login"); await page.fill('input[name="email"]', "admin@test.local"); await page.fill('input[name="password"]', "Test-Password-123"); await page.getByRole("button", { name: "Sign in" }).click();
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.getByRole("button", { name: "Content" }).click();
  const frame = page.frameLocator('iframe[title="Preview"]'); await expect(frame.locator("h1")).toBeVisible();
});
