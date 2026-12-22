"use client";
import { useCallback, useEffect, useState } from "react";
import { Card, danger, ghost, inp, primary, useAdmin } from "./ui";
export default function MediaTab() {
  const { api, me } = useAdmin(); const [list, setList] = useState<any[]>([]); const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  const load = useCallback(() => api("/api/admin/media").then(setList), [api]); useEffect(() => { load(); }, [load]);
  const csrf = (api as any).csrf as string;
  async function upload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMsg("");
    const r = await fetch("/api/admin/media", { method: "POST", headers: { "x-csrf-token": csrf }, body: new FormData(e.currentTarget) });
    const d = await r.json().catch(() => ({})); setBusy(false);
    if (!r.ok) setMsg(d.error || "Upload failed"); else { setMsg(`Uploaded: converted to WebP, ${(d.bytes / 1024).toFixed(0)}KB`); (e.target as HTMLFormElement).reset(); load(); }
  }
  const canEdit = me.role !== "sales";
  return (
    <div className="grid gap-4">
      {canEdit && <Card title="Upload image"><form onSubmit={upload} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
        <input className={inp} type="file" name="file" accept="image/jpeg,image/png,image/webp" required aria-label="Image file" />
        <input className={inp} name="alt" placeholder="Alt text (describe the image)" maxLength={200} aria-label="Alt text" />
        <button className={primary} disabled={busy}>{busy ? "Processing…" : "Upload"}</button></form>
        <p className="mt-2 text-xs text-gray-500">JPEG, PNG or WebP up to 8MB. Automatically resized and converted to WebP under 150KB. SVG is not accepted.</p><p role="status" className="text-sm">{msg}</p></Card>}
      <Card title={`Media (${list.length})`}><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{list.map((m) => (
        <div key={m.id} className="rounded-lg border p-2 text-sm"><img src={`/media/${m.file}`} alt={m.alt.en} className="h-32 w-full rounded object-cover" />
          <p className="mt-1 text-xs text-gray-500">{m.width}×{m.height} · {(m.bytes / 1024).toFixed(0)}KB</p>
          {canEdit && <><input className={`${inp} mt-1`} aria-label="Alt EN" defaultValue={m.alt.en} placeholder="Alt (EN)" onBlur={(e) => api(`/api/admin/media/${m.id}`, "PATCH", { en: e.target.value, ms: m.alt.ms }).then(load)} />
            <input className={`${inp} mt-1`} aria-label="Alt BM" defaultValue={m.alt.ms} placeholder="Alt (BM)" onBlur={(e) => api(`/api/admin/media/${m.id}`, "PATCH", { en: m.alt.en, ms: e.target.value }).then(load)} />
            <button className={`${danger} mt-2 w-full`} onClick={async () => { if (confirm("Delete this image?")) { try { await api(`/api/admin/media/${m.id}`, "DELETE"); load(); } catch (e) { setMsg((e as Error).message); } } }}>Delete</button></>}</div>))}
        {list.length === 0 && <p className="text-sm text-gray-500">No images yet.</p>}</div></Card>
    </div>
  );
}
