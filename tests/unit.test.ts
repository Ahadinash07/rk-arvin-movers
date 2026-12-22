import { describe, it, expect } from "vitest";
import { leadSchema } from "../src/lib/lead";
import { csvCell } from "../src/lib/csv";
const base = { name: "Ali", phone: "+60123456789", pickup: "Puchong", destination: "Cheras", date: "2027-01-10", property: "House", lorry: "3 Ton", helpers: 2, consent: true, lang: "en", eventId: "abcdefgh12" };
describe("lead schema", () => {
  it("accepts valid", () => expect(leadSchema.safeParse(base).success).toBe(true));
  it("rejects no consent", () => expect(leadSchema.safeParse({ ...base, consent: false }).success).toBe(false));
  it("rejects bad phone", () => expect(leadSchema.safeParse({ ...base, phone: "abc" }).success).toBe(false));
  it("rejects bad lorry", () => expect(leadSchema.safeParse({ ...base, lorry: "10 Ton" }).success).toBe(false));
});
describe("csv", () => {
  it("blocks formulas", () => expect(csvCell("=HYPERLINK(1)")).toBe(`"'=HYPERLINK(1)"`));
  it("escapes quotes", () => expect(csvCell('a"b')).toBe('"a""b"'));
});
import { filterLeads } from "../src/lib/lead-query";
describe("lead filters", () => {
  const rows: any[] = [
    { id: "1", name: "Ali", phone: "1", createdAt: "2026-12-20T01:00:00Z", status: "New", attribution: { utm_source: "google" } },
    { id: "2", name: "Bala", phone: "2", createdAt: "2026-12-21T01:00:00Z", status: "Won", duplicate: true, attribution: {} },
  ];
  it("searches, filters and sorts", () => {
    expect(filterLeads(rows, { q: "ali" }).map((r) => r.id)).toEqual(["1"]);
    expect(filterLeads(rows, { status: "Won" }).map((r) => r.id)).toEqual(["2"]);
    expect(filterLeads(rows, { from: "2026-12-21" }).map((r) => r.id)).toEqual(["2"]);
    expect(filterLeads(rows, { source: "direct" }).map((r) => r.id)).toEqual(["2"]);
    expect(filterLeads(rows, { sort: "createdAt", dir: "asc" }).map((r) => r.id)).toEqual(["1", "2"]);
  });
});
import { buildLeadSchema } from "../src/lib/lead";
import { DEFAULT_FORM_CFG, mergeCfg } from "../src/lib/form-fields";
describe("configurable form fields", () => {
  const minimal = { name: "Ali", phone: "+60123456789", consent: true, lang: "en", eventId: "abcdefgh12" };
  const cfg = (o: object) => mergeCfg({ ...DEFAULT_FORM_CFG, ...o } as never);
  it("rejects missing required fields by default", () => expect(buildLeadSchema(DEFAULT_FORM_CFG).safeParse(minimal).success).toBe(false));
  it("accepts a form with optional/hidden fields left out", () => {
    const c = cfg({ pickup: { enabled: true, required: false }, destination: { enabled: false, required: false }, date: { enabled: false, required: false }, property: { enabled: false, required: false }, lorry: { enabled: true, required: false }, helpers: { enabled: false, required: false } });
    const r = buildLeadSchema(c).safeParse(minimal); expect(r.success ? "ok" : JSON.stringify(r.error.issues.map((i) => [i.path, i.message]))).toBe("ok");
    if (r.success) expect(r.data.destination).toBe("");
  });
  it("still validates an optional field when it is filled in wrongly", () => {
    const c = cfg({ lorry: { enabled: true, required: false } });
    const base = { ...minimal, pickup: "aa", destination: "bb", date: "2030-01-01", property: "House", helpers: 1 };
    expect(buildLeadSchema(c).safeParse({ ...base, lorry: "" }).success).toBe(true);
    expect(buildLeadSchema(c).safeParse({ ...base, lorry: "100 Ton" }).success).toBe(false); // wrong values are still rejected, not silently dropped
  });
  it("hidden fields ignore submitted values", () => {
    const c = cfg({ pickup: { enabled: false, required: false } });
    const r = buildLeadSchema(c).safeParse({ ...minimal, pickup: "<script>", destination: "bb", date: "2030-01-01", property: "House", lorry: "1 Ton", helpers: 1 });
    expect(r.success && r.data.pickup).toBe("");
  });
  it("name and phone can never be disabled or optional", () => {
    const m = mergeCfg({ name: { enabled: false, required: false }, phone: { enabled: true, required: false } });
    expect(m.name).toEqual({ enabled: true, required: true }); expect(m.phone).toEqual({ enabled: true, required: true });
  });
});
