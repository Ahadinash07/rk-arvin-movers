"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { FIELD_KEYS, LOCKED, mergeCfg } from "@/lib/form-fields";
import { Card, danger, ghost, inp, primary, useAdmin } from "./ui";
import ImageField, { type MediaItem } from "./ImageField";

type Doc = any;
const GROUPS: { id: string; label: string; keys: string[] }[] = [
  { id: "hero", label: "Hero", keys: ["tagline", "hero"] }, { id: "about", label: "Why choose us", keys: ["about"] }, { id: "services", label: "Services", keys: ["services"] },
  { id: "vehicles", label: "Vehicles", keys: ["vehicles"] }, { id: "gallery", label: "Gallery", keys: ["gallery"] }, { id: "areas", label: "Areas we serve", keys: ["areas"] }, { id: "steps", label: "How it works", keys: ["steps"] },
  { id: "testimonials", label: "Testimonials", keys: ["testimonials"] }, { id: "contact", label: "Quote form", keys: ["form"] }, { id: "faq", label: "FAQ", keys: ["faqH", "faq"] }, { id: "final", label: "Final CTA", keys: ["final"] },
];
const EXTRA = [{ id: "_seo", label: "SEO & metadata", keys: ["title", "desc"] }, { id: "_global", label: "Buttons, nav & footer", keys: ["nav", "cta", "footer", "consent", "thanks"] }, { id: "_privacy", label: "Privacy policy", keys: ["privacy"] }, { id: "_headlines", label: "Approved headlines", keys: [] }, { id: "_images", label: "Images", keys: [] }, { id: "_settings", label: "Settings & tracking", keys: [] }, { id: "_form", label: "Quote form fields", keys: [] }];
const get = (o: any, path: (string | number)[]) => path.reduce((a, k) => a?.[k], o);
const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));
const blank = (v: any): any => typeof v === "string" ? "" : Array.isArray(v) ? [] : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, blank(x)]));
function setIn(o: any, path: (string | number)[], fn: (cur: any) => any) { const n = clone(o); let t = n; for (const k of path.slice(0, -1)) t = t[k]; const last = path[path.length - 1]; t[last] = fn(t[last]); return n; }

export default function Content() {
  const { api, me } = useAdmin();
  const [doc, setDoc] = useState<Doc>(null); const [meta, setMeta] = useState<any>({}); const [sel, setSel] = useState("hero"); const [lang, setLang] = useState<"en" | "ms">("en");
  const [msg, setMsg] = useState(""); const [dirtyLocal, setDirtyLocal] = useState(false); const [tick, setTick] = useState(0); const [mobile, setMobile] = useState(false);
  const [versions, setVersions] = useState<any[] | null>(null); const [mediaList, setMedia] = useState<MediaItem[]>([]); const drag = useRef<number | null>(null);
  const addMedia = useCallback((m: MediaItem) => setMedia((cur) => (cur.some((x) => x.id === m.id) ? cur : [m, ...cur])), []);
  const load = useCallback(async () => { const d = await api("/api/admin/content"); setDoc(clone(d.draft)); setMeta(d); setDirtyLocal(false); setMedia(await api("/api/admin/media")); }, [api]);
  useEffect(() => { load(); }, [load]);
  if (!doc) return <p>Loading…</p>;
  const change = (d: Doc) => { setDoc(d); setDirtyLocal(true); };
  const save = async () => { try { await api("/api/admin/content", "PUT", { doc }); setMsg("Draft saved"); setTick((t) => t + 1); await load(); return true; } catch (e) { setMsg(`Save failed: ${(e as Error).message}`); return false; } };
  const publish = async () => { if (dirtyLocal && !(await save())) return; try { await api("/api/admin/content/publish", "POST"); setMsg("Published — live now"); await load(); } catch (e) { setMsg(`Publish failed: ${(e as Error).message}`); } };
  const move = (from: number, to: number) => { if (to < 0 || to >= doc.sections.length) return; const s = [...doc.sections]; const [x] = s.splice(from, 1); s.splice(to, 0, x); change({ ...doc, sections: s }); };
  const group = [...GROUPS, ...EXTRA].find((g) => g.id === sel)!;
  const isAdmin = me.role === "admin";

  const Node = ({ path, label }: { path: (string | number)[]; label: string }) => {
    const v = get(doc.texts[lang], path);
    if (typeof v === "string") {
      const long = v.length > 70 || /p\d?$|desc|text$/i.test(String(path[path.length - 1]));
      return <label className="block text-sm"><span className="font-semibold text-gray-700">{label}</span>{long
        ? <textarea className={inp} rows={3} value={v} maxLength={4000} onChange={(e) => change(setIn(doc, ["texts", lang, ...path], () => e.target.value))} />
        : <input className={inp} value={v} maxLength={4000} onChange={(e) => change(setIn(doc, ["texts", lang, ...path], () => e.target.value))} />}</label>;
    }
    if (Array.isArray(v)) {
      const tpl = blank(v[0] ?? "");
      return (<fieldset className="rounded-lg border border-gray-200 p-3"><legend className="px-1 text-sm font-bold">{label} <span className="font-normal text-gray-500">({v.length})</span></legend>
        {v.map((_: unknown, i: number) => (<div key={i} className="mb-3 rounded-lg bg-gray-50 p-2"><div className="flex justify-between"><span className="text-xs text-gray-500">#{i + 1}</span>
          <span className="flex gap-1"><button type="button" className="text-xs underline" disabled={i === 0} onClick={() => { let d = doc; for (const l of ["en", "ms"]) d = setIn(d, ["texts", l, ...path], (a: any[]) => { const n = [...a]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; return n; }); change(d); }}>up</button>
            <button type="button" className="text-xs text-red-700 underline" onClick={() => { let d = doc; for (const l of ["en", "ms"]) d = setIn(d, ["texts", l, ...path], (a: any[]) => a.filter((_, j) => j !== i)); change(d); }}>remove (both languages)</button></span></div>
          <Node path={[...path, i]} label={`Item ${i + 1}`} /></div>))}
        <button type="button" className={ghost} onClick={() => { let d = doc; for (const l of ["en", "ms"]) d = setIn(d, ["texts", l, ...path], (a: any[]) => [...a, clone(tpl)]); change(d); }}>+ Add item (both languages)</button></fieldset>);
    }
    if (v && typeof v === "object") return <div className="grid gap-3">{Object.keys(v).map((k) => <Node key={k} path={[...path, k]} label={k} />)}</div>;
    return null;
  };

  const set = (path: string[], val: any) => change(setIn(doc, path, () => val));
  const S = doc.settings;
  const Field = ({ label, path, ph }: { label: string; path: string[]; ph?: string }) => <label className="block text-sm font-semibold">{label}<input className={inp} placeholder={ph} value={get(doc, path)} disabled={!isAdmin} onChange={(e) => set(path, e.target.value)} /></label>;
  const ImgCard = ({ label, hint, path, aspect }: { label: string; hint?: string; path: (string | number)[]; aspect?: string }) => (
    <ImageField
      label={label}
      hint={hint}
      value={get(doc, path) || ""}
      mediaList={mediaList}
      aspect={aspect}
      onUploaded={addMedia}
      onChange={(id) => change(setIn(doc, path as any, () => id))}
    />
  );

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_420px]">
      <div className="grid gap-4">
        <Card title="Landing page content" right={<div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-gray-500">{meta.dirty || dirtyLocal ? "Unpublished changes" : "Live = draft"}</span>
          <button className={ghost} onClick={async () => setVersions(await api("/api/admin/content/versions"))}>Version history</button>
          <button className={ghost} onClick={save} disabled={!dirtyLocal}>Save draft</button><button className={primary} onClick={publish}>Publish</button></div>}>
          <p role="status" className="min-h-5 text-sm text-gray-600">{msg}</p>
          <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
            <div>
              <p className="mb-1 text-xs font-bold uppercase text-gray-500">Sections (drag to reorder)</p>
              <ul>{doc.sections.map((s: any, i: number) => { const g = GROUPS.find((x) => x.id === s.id)!; return (
                <li key={s.id} draggable onDragStart={() => (drag.current = i)} onDragOver={(e) => e.preventDefault()} onDrop={() => drag.current !== null && move(drag.current, i)}
                  className={`mb-1 flex items-center gap-1 rounded-lg border p-1 text-sm ${sel === s.id ? "border-[#f26b0f] bg-orange-50" : "border-gray-200 bg-white"}`}>
                  <span aria-hidden className="cursor-grab px-1 text-gray-400">⋮⋮</span>
                  <button className="min-h-11 flex-1 text-left font-semibold" onClick={() => setSel(s.id)}>{g.label}</button>
                  <button aria-label={`Move ${g.label} up`} className="h-11 w-8" onClick={() => move(i, i - 1)}>↑</button><button aria-label={`Move ${g.label} down`} className="h-11 w-8" onClick={() => move(i, i + 1)}>↓</button>
                  <input type="checkbox" aria-label={`Show ${g.label}`} className="h-5 w-5" checked={s.visible} onChange={(e) => change({ ...doc, sections: doc.sections.map((x: any) => x.id === s.id ? { ...x, visible: e.target.checked } : x) })} /></li>); })}</ul>
              <p className="mb-1 mt-3 text-xs font-bold uppercase text-gray-500">Other</p>
              {EXTRA.filter((g) => isAdmin || (g.id !== "_settings" && g.id !== "_form")).map((g) => <button key={g.id} className={`mb-1 block min-h-11 w-full rounded-lg border px-3 text-left text-sm font-semibold ${sel === g.id ? "border-[#f26b0f] bg-orange-50" : "border-gray-200 bg-white"}`} onClick={() => setSel(g.id)}>{g.label}</button>)}
            </div>
            <div className="grid content-start gap-4">
              {group.keys.length > 0 && <div className="flex gap-1" role="tablist">{(["en", "ms"] as const).map((l) => <button key={l} role="tab" aria-selected={lang === l} className={`min-h-11 rounded-lg px-4 text-sm font-bold ${lang === l ? "bg-[#0b2545] text-white" : "bg-gray-100"}`} onClick={() => setLang(l)}>{l === "en" ? "English" : "Bahasa Malaysia"}</button>)}</div>}
              {group.keys.map((k) => <Node key={k + lang} path={[k]} label={k} />)}
              {sel === "hero" && (
                <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-3">
                  <div>
                    <b className="text-sm text-[#0b2545]">Hero images</b>
                    <p className="text-xs text-gray-500">Upload directly here or choose from your library. Remember to click Save draft &amp; Publish.</p>
                  </div>
                  <ImgCard label="Hero image — Desktop" hint="Wide landscape crop (16:9 recommended)" path={["settings", "images", "heroDesktop"]} aspect="aspect-[16/9]" />
                  <ImgCard label="Hero image — Mobile" hint="Portrait / vertical crop (3:4 recommended)" path={["settings", "images", "heroMobile"]} aspect="aspect-[3/4]" />
                </div>
              )}
              {sel === "about" && (
                <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-3">
                  <b className="text-sm text-[#0b2545]">About section photo</b>
                  <ImgCard label="Team / Moving photo" hint="Shown beside the About Us highlights (4:3 recommended)" path={["settings", "images", "about"]} />
                </div>
              )}
              {sel === "areas" && (
                <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-3">
                  <b className="text-sm text-[#0b2545]">Areas background image</b>
                  <ImgCard label="Areas section background" hint="Wide landscape dusk/skyline photo recommended" path={["settings", "images", "areas"]} aspect="aspect-[16/9]" />
                </div>
              )}
              {sel === "final" && (
                <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-3">
                  <b className="text-sm text-[#0b2545]">Final call-to-action background</b>
                  <ImgCard label="Final CTA background" hint="Wide landscape photo behind the closing headline" path={["settings", "images", "cta"]} aspect="aspect-[16/9]" />
                </div>
              )}
              {sel === "vehicles" && (
                <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-3">
                  <div>
                    <b className="text-sm text-[#0b2545]">Vehicle photos</b>
                    <p className="text-xs text-gray-500">Upload or replace each lorry card photo directly below.</p>
                  </div>
                  {[0, 1, 2, 3].map((i) => (
                    <ImgCard key={i} label={["1-Ton Lorry", "3-Ton Lorry", "5-Ton Lorry", "Box Truck"][i]} hint="4:3 landscape crop recommended" path={["settings", "images", "vehicles", i]} />
                  ))}
                </div>
              )}
              {sel === "_images" && (
                <div className="grid gap-3">
                  <p className="text-xs text-gray-600">All website image slots in one place. You can also edit each photo directly inside its own section (Hero, About, Vehicles, Gallery, Areas, Final CTA).</p>
                  <ImgCard label="Hero image — Desktop" hint="Wide landscape crop" path={["settings", "images", "heroDesktop"]} aspect="aspect-[16/9]" />
                  <ImgCard label="Hero image — Mobile" hint="Portrait / square crop" path={["settings", "images", "heroMobile"]} aspect="aspect-[3/4]" />
                  <ImgCard label="About section photo" hint="4:3 landscape" path={["settings", "images", "about"]} />
                  <ImgCard label="1-Ton Lorry" path={["settings", "images", "vehicles", 0]} />
                  <ImgCard label="3-Ton Lorry" path={["settings", "images", "vehicles", 1]} />
                  <ImgCard label="5-Ton Lorry" path={["settings", "images", "vehicles", 2]} />
                  <ImgCard label="Box Truck" path={["settings", "images", "vehicles", 3]} />
                  <ImgCard label="Areas section background" hint="Wide landscape" path={["settings", "images", "areas"]} aspect="aspect-[16/9]" />
                  <ImgCard label="Final call-to-action background" hint="Wide landscape" path={["settings", "images", "cta"]} aspect="aspect-[16/9]" />
                </div>
              )}
              {sel === "gallery" && <GalleryEditor doc={doc} change={change} mediaList={mediaList} onUploaded={addMedia} lang={lang} />}
              {sel === "testimonials" && <Testimonials doc={doc} change={change} lang={lang} />}
              {sel === "_headlines" && <Headlines doc={doc} change={change} />}
              {sel === "_form" && isAdmin && (() => { const cfg = mergeCfg(S.formFields); const names: Record<string, string> = { name: "Full name", phone: "Phone number", pickup: "Pickup location", destination: "Destination", date: "Moving date", property: "Property type", lorry: "Preferred lorry", helpers: "Number of helpers", notes: "Additional requirements" };
                return <div className="grid gap-2"><p className="text-sm text-gray-600">Choose which fields appear in the quote form and which are mandatory. Name and phone are always required. Field labels are edited under “Quote form” (EN/BM). Save draft, then Publish.</p>
                  <table className="w-full text-sm"><thead><tr className="text-left"><th className="p-2">Field</th><th className="p-2">Show</th><th className="p-2">Required</th></tr></thead><tbody>{FIELD_KEYS.map((k) => <tr key={k} className="border-t"><td className="p-2">{names[k]}</td>
                    <td className="p-2"><input type="checkbox" aria-label={`Show ${names[k]}`} className="h-5 w-5" checked={cfg[k].enabled} disabled={LOCKED.includes(k)} onChange={(e) => set(["settings", "formFields"], mergeCfg({ ...cfg, [k]: { enabled: e.target.checked, required: e.target.checked && cfg[k].required } }))} /></td>
                    <td className="p-2"><input type="checkbox" aria-label={`${names[k]} required`} className="h-5 w-5" checked={cfg[k].required} disabled={LOCKED.includes(k) || !cfg[k].enabled} onChange={(e) => set(["settings", "formFields"], mergeCfg({ ...cfg, [k]: { enabled: true, required: e.target.checked } }))} /></td></tr>)}</tbody></table></div>; })()}
              {sel === "_settings" && isAdmin && <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Brand name" path={["settings", "name"]} /><Field label="Registered business name" path={["settings", "legalName"]} /><Field label="Address" path={["settings", "address"]} />
                <Field label="Phone (tel: link, e.g. +60122633148)" path={["settings", "phone"]} /><Field label="WhatsApp number (digits only, e.g. 60122633148)" path={["settings", "whatsapp"]} />
                <Field label="WhatsApp message (English)" path={["settings", "waMsg", "en"]} /><Field label="WhatsApp message (BM)" path={["settings", "waMsg", "ms"]} />
                <Field label="GTM ID" path={["settings", "tracking", "gtm"]} ph="GTM-XXXXXXX" /><Field label="GA4 ID" path={["settings", "tracking", "ga4"]} ph="G-XXXXXXXXXX" />
                <Field label="Google Ads ID" path={["settings", "tracking", "adsId"]} ph="AW-123456789" /><Field label="Google Ads conversion label" path={["settings", "tracking", "adsLabel"]} />
                <Field label="Meta Pixel ID" path={["settings", "tracking", "metaPixel"]} /><Field label="Search Console verification" path={["settings", "tracking", "gsc"]} />
                <Field label="Turnstile site key (public)" path={["settings", "tracking", "turnstileSiteKey"]} /><Field label="Lead alert email" path={["settings", "alertEmail"]} /><Field label="Lead alert webhook (https only)" path={["settings", "webhookUrl"]} />
                <p className="text-xs text-gray-500 sm:col-span-2">Secrets (Turnstile secret, Meta CAPI token, SMTP) live in environment variables, never here.</p></div>}
            </div>
          </div>
        </Card>
        {versions && <Card title="Version history" right={<button className={ghost} onClick={() => setVersions(null)}>Close</button>}>
          {versions.length === 0 ? <p className="text-sm text-gray-500">No published versions yet.</p> : <ul className="grid gap-1 text-sm">{versions.map((v) => <li key={v.id} className="flex flex-wrap items-center justify-between gap-2 rounded bg-gray-50 p-2"><span>{new Date(v.at).toLocaleString()} · {v.by}</span><button className={ghost} onClick={async () => { if (confirm("Restore this version into the draft? You can review it before publishing.")) { await api("/api/admin/content/versions", "POST", { id: v.id }); setMsg("Restored into draft — review and publish"); setVersions(null); setTick(tick + 1); load(); } }}>Restore to draft</button></li>)}</ul>}</Card>}
      </div>
      <Card title="Live preview (draft)" right={<div className="flex gap-1">{(["en", "ms"] as const).map((l) => <button key={l} className={ghost} onClick={() => setLang(l)}>{l.toUpperCase()}</button>)}<button className={ghost} onClick={() => setMobile(!mobile)}>{mobile ? "Desktop" : "Mobile"}</button></div>}>
        <p className="mb-2 text-xs text-gray-500">Shows the saved draft. Click “Save draft” to refresh.</p>
        <iframe key={`${tick}${lang}`} title="Preview" src={`/admin/preview?lang=${lang}`} className={`mx-auto h-[70vh] w-full rounded-lg border ${mobile ? "max-w-[375px]" : ""}`} />
      </Card>
    </div>
  );
}
function GalleryEditor({ doc, change, mediaList, onUploaded, lang }: { doc: Doc; change: (d: Doc) => void; mediaList: MediaItem[]; onUploaded: (m: MediaItem) => void; lang: "en" | "ms" }) {
  const { api } = useAdmin();
  const quickRef = useRef<HTMLInputElement | null>(null);
  const [quickBusy, setQuickBusy] = useState(false);
  const [quickMsg, setQuickMsg] = useState("");
  const list: any[] = doc.gallery || [];
  const cats: [string, string][] = [["moving", "House Moving"], ["packing", "Packing"], ["vehicles", "Our Fleet"], ["office", "Office Moving"]];
  const upd = (i: number, patch: object) => change({ ...doc, gallery: list.map((g, j) => (j === i ? { ...g, ...patch } : g)) });
  const swap = (from: number, to: number) => {
    if (to < 0 || to >= list.length) return;
    const next = [...list];
    const [x] = next.splice(from, 1);
    next.splice(to, 0, x);
    change({ ...doc, gallery: next });
  };
  const csrf = (api as unknown as { csrf: string }).csrf;

  async function quickUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setQuickBusy(true);
    setQuickMsg("Uploading & adding to gallery…");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("alt", "Gallery photo");
      const r = await fetch("/api/admin/media", { method: "POST", headers: { "x-csrf-token": csrf }, body: fd });
      const d = await r.json().catch(() => ({}));
      if (r.status === 401) { location.href = "/admin/login"; return; }
      if (!r.ok) throw new Error(d.error || "Upload failed");
      onUploaded(d as MediaItem);
      change({
        ...doc,
        gallery: [
          ...list,
          { id: crypto.randomUUID(), mediaId: d.id, category: "moving", title: { en: "", ms: "" }, caption: { en: "", ms: "" } },
        ],
      });
      setQuickMsg(`Added (${(d.bytes / 1024).toFixed(0)}KB WebP) — add title & caption, then Save draft & Publish.`);
    } catch (err) {
      setQuickMsg((err as Error).message);
    } finally {
      setQuickBusy(false);
      if (quickRef.current) quickRef.current.value = "";
    }
  }

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-orange-200 bg-orange-50/70 p-3">
        <div>
          <p className="text-sm font-bold text-[#0b2545]">Gallery photos ({list.length})</p>
          <p className="text-xs text-gray-600">Upload a new photo directly — it is auto-compressed and added right here.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input ref={quickRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={quickUpload} />
          <button type="button" disabled={quickBusy} className={`${primary} !min-h-10 !px-3.5 text-xs`} onClick={() => quickRef.current?.click()}>
            {quickBusy ? "Uploading…" : "+ Upload & add photo"}
          </button>
          <button
            type="button"
            className={`${ghost} !min-h-10 !px-3 text-xs`}
            onClick={() =>
              change({
                ...doc,
                gallery: [
                  ...list,
                  { id: crypto.randomUUID(), mediaId: "", category: "moving", title: { en: "", ms: "" }, caption: { en: "", ms: "" } },
                ],
              })
            }
          >
            + Add from library
          </button>
        </div>
        {quickMsg && <p className="w-full text-xs font-medium text-[#0b2545]">{quickMsg}</p>}
      </div>

      {list.map((g, i) => (
        <div key={g.id} className="grid gap-2.5 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wide text-[#0b2545]">Photo #{i + 1}</span>
            <div className="flex items-center gap-1">
              <button type="button" className={`${ghost} !min-h-9 !px-2.5 text-xs`} disabled={i === 0} onClick={() => swap(i, i - 1)} aria-label="Move photo up">↑</button>
              <button type="button" className={`${ghost} !min-h-9 !px-2.5 text-xs`} disabled={i === list.length - 1} onClick={() => swap(i, i + 1)} aria-label="Move photo down">↓</button>
              <button type="button" className={`${danger} !min-h-9 !px-3 text-xs`} onClick={() => change({ ...doc, gallery: list.filter((_, j) => j !== i) })}>Delete</button>
            </div>
          </div>

          <ImageField
            label="Photo"
            value={g.mediaId}
            mediaList={mediaList}
            onUploaded={onUploaded}
            onChange={(id) => upd(i, { mediaId: id })}
            allowRemove={false}
          />

          <div className="grid gap-2 sm:grid-cols-2">
            <label className="block text-xs font-semibold">Category
              <select className={inp} value={g.category} onChange={(e) => upd(i, { category: e.target.value })}>
                {cats.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </label>
            <label className="block text-xs font-semibold">Title ({lang === "en" ? "English" : "Bahasa Malaysia"})
              <input className={inp} maxLength={120} placeholder="e.g. Smooth Ramp Loading" value={g.title?.[lang] || ""} onChange={(e) => upd(i, { title: { ...(g.title || { en: "", ms: "" }), [lang]: e.target.value } })} />
            </label>
          </div>
          <label className="block text-xs font-semibold">Caption ({lang === "en" ? "English" : "Bahasa Malaysia"})
            <textarea className={inp} rows={2} maxLength={300} placeholder="Short description shown on hover and inside the lightbox" value={g.caption?.[lang] || ""} onChange={(e) => upd(i, { caption: { ...(g.caption || { en: "", ms: "" }), [lang]: e.target.value } })} />
          </label>
        </div>
      ))}
    </div>
  );
}
function Testimonials({ doc, change, lang }: { doc: Doc; change: (d: Doc) => void; lang: "en" | "ms" }) {
  const list = doc.testimonials;
  const upd = (i: number, k: string, v: string) => change({ ...doc, testimonials: list.map((t: any, j: number) => (j === i ? { ...t, [k]: v } : t)) });
  return (<div className="grid gap-3"><p className="text-sm text-gray-600">Only add real testimonials from real customers. The section stays hidden on the site while the list is empty.</p>
    {list.map((t: any, i: number) => (<div key={t.id} className="grid gap-2 rounded-lg border p-3"><input className={inp} aria-label="Customer name" placeholder="Customer name" value={t.name} onChange={(e) => upd(i, "name", e.target.value)} /><input className={inp} aria-label="Location" placeholder="Location (optional)" value={t.location} onChange={(e) => upd(i, "location", e.target.value)} />
      <textarea className={inp} rows={3} aria-label={`Quote (${lang})`} placeholder={`Quote (${lang === "en" ? "English" : "Bahasa Malaysia"})`} value={t[lang]} onChange={(e) => upd(i, lang, e.target.value)} />
      <button className={danger} onClick={() => change({ ...doc, testimonials: list.filter((_: any, j: number) => j !== i) })}>Delete</button></div>))}
    <button className={ghost} onClick={() => change({ ...doc, testimonials: [...list, { id: crypto.randomUUID(), name: "", location: "", en: "", ms: "" }] })}>+ Add testimonial</button></div>);
}
function Headlines({ doc, change }: { doc: Doc; change: (d: Doc) => void }) {
  const list = doc.headlines;
  const upd = (i: number, k: string, v: string) => change({ ...doc, headlines: list.map((t: any, j: number) => (j === i ? { ...t, [k]: v } : t)) });
  return (<div className="grid gap-3"><p className="text-sm text-gray-600">Use <code>/?h=KEY</code> (or <code>/ms?h=KEY</code>) in ad URLs. Only keys listed here are accepted; those pages are set to noindex.</p>
    {list.map((t: any, i: number) => (<div key={i} className="grid gap-2 rounded-lg border p-3"><input className={inp} aria-label="Key" placeholder="key (a-z, 0-9, -)" value={t.key} onChange={(e) => upd(i, "key", e.target.value.toLowerCase())} /><input className={inp} aria-label="English headline" placeholder="English headline" value={t.en} onChange={(e) => upd(i, "en", e.target.value)} /><input className={inp} aria-label="BM headline" placeholder="BM headline" value={t.ms} onChange={(e) => upd(i, "ms", e.target.value)} />
      <button className={danger} onClick={() => change({ ...doc, headlines: list.filter((_: any, j: number) => j !== i) })}>Delete</button></div>))}
    <button className={ghost} onClick={() => change({ ...doc, headlines: [...list, { key: `variant-${list.length + 1}`, en: "", ms: "" }] })}>+ Add headline</button></div>);
}
