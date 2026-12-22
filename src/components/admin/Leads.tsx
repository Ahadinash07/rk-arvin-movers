"use client";
import { useCallback, useEffect, useState } from "react";
import { Card, danger, ghost, inp, primary, useAdmin } from "./ui";
const STATUSES = ["New", "Contacted", "Qualified", "Won", "Lost", "Spam"];
export default function Leads() {
  const { api, me } = useAdmin();
  const [f, setF] = useState({ q: "", status: "", from: "", to: "", dup: "", sort: "createdAt", dir: "desc", page: 1 });
  const [data, setData] = useState<{ total: number; rows: any[]; pageSize: number }>({ total: 0, rows: [], pageSize: 20 });
  const [sel, setSel] = useState<Set<string>>(new Set()); const [open, setOpen] = useState<any>(null); const [msg, setMsg] = useState("");
  const qs = useCallback(() => new URLSearchParams(Object.entries(f).filter(([, v]) => v !== "" && v !== 1).map(([k, v]) => [k, String(v)])).toString() + `&page=${f.page}`, [f]);
  const load = useCallback(() => api(`/api/admin/leads?${qs()}`).then(setData).catch(() => setMsg("Failed to load")), [api, qs]);
  useEffect(() => { const t = setTimeout(load, 200); return () => clearTimeout(t); }, [load]);
  const sort = (k: string) => setF({ ...f, sort: k, dir: f.sort === k && f.dir === "desc" ? "asc" : "desc", page: 1 });
  const bulk = async (action: string, value?: string) => { if (action === "delete" && !confirm(`Permanently delete ${sel.size} lead(s)?`)) return; const r = await api("/api/admin/leads/bulk", "POST", { ids: [...sel], action, value }); setMsg(`${r.n} updated`); setSel(new Set()); load(); };
  const pages = Math.max(1, Math.ceil(data.total / data.pageSize));
  const th = (k: string, l: string) => <th className="cursor-pointer whitespace-nowrap p-2 text-left" onClick={() => sort(k)} aria-sort={f.sort === k ? (f.dir === "asc" ? "ascending" : "descending") : "none"}>{l}{f.sort === k ? (f.dir === "asc" ? " ▲" : " ▼") : ""}</th>;
  return (
    <div className="grid gap-4">
      <Card title={`Leads (${data.total})`} right={<a className={ghost} href={`/api/admin/leads/export?${qs()}`}>Export CSV</a>}>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-6">
          <input className={`${inp} lg:col-span-2`} placeholder="Search name, phone, place…" aria-label="Search" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value, page: 1 })} />
          <select className={inp} aria-label="Status" value={f.status} onChange={(e) => setF({ ...f, status: e.target.value, page: 1 })}><option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
          <input className={inp} type="date" aria-label="From" value={f.from} onChange={(e) => setF({ ...f, from: e.target.value, page: 1 })} />
          <input className={inp} type="date" aria-label="To" value={f.to} onChange={(e) => setF({ ...f, to: e.target.value, page: 1 })} />
          <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={f.dup === "1"} onChange={(e) => setF({ ...f, dup: e.target.checked ? "1" : "", page: 1 })} />Duplicates only</label>
        </div>
        {sel.size > 0 && <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg bg-orange-50 p-2 text-sm"><b>{sel.size} selected</b>
          <select className={`${inp} !w-auto`} aria-label="Set status" defaultValue="" onChange={(e) => { if (e.target.value) bulk("status", e.target.value); e.target.value = ""; }}><option value="">Set status…</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
          <button className={ghost} onClick={() => { const o = prompt("Assign owner (name)"); if (o !== null) bulk("owner", o); }}>Assign owner</button>
          {me.role === "admin" && <button className={danger} onClick={() => bulk("delete")}>Delete</button>}</div>}
        <p role="status" className="mt-2 text-sm text-gray-600">{msg}</p>
        <div className="mt-2 overflow-x-auto"><table className="w-full min-w-[720px] text-sm"><thead className="bg-gray-50"><tr>
          <th className="p-2"><input type="checkbox" aria-label="Select all" checked={data.rows.length > 0 && data.rows.every((r) => sel.has(r.id))} onChange={(e) => setSel(e.target.checked ? new Set(data.rows.map((r) => r.id)) : new Set())} /></th>
          {th("createdAt", "Received")}{th("name", "Name")}<th className="p-2 text-left">Phone</th><th className="p-2 text-left">Route</th>{th("date", "Move date")}{th("status", "Status")}{th("followUp", "Follow-up")}</tr></thead>
          <tbody>{data.rows.map((r) => (<tr key={r.id} className="cursor-pointer border-t hover:bg-gray-50" onClick={() => setOpen(r)}>
            <td className="p-2" onClick={(e) => e.stopPropagation()}><input type="checkbox" aria-label={`Select ${r.name}`} checked={sel.has(r.id)} onChange={(e) => { const n = new Set(sel); e.target.checked ? n.add(r.id) : n.delete(r.id); setSel(n); }} /></td>
            <td className="whitespace-nowrap p-2">{new Date(r.createdAt).toLocaleString()}</td><td className="p-2">{r.name}{r.duplicate && <span className="ml-1 rounded bg-yellow-200 px-1 text-xs">dup</span>}</td><td className="p-2">{r.phone}</td>
            <td className="p-2">{r.pickup} → {r.destination}</td><td className="p-2">{r.date}</td><td className="p-2">{r.status}</td><td className="p-2">{r.followUp}</td></tr>))}
            {data.rows.length === 0 && <tr><td colSpan={8} className="p-6 text-center text-gray-500">No leads match.</td></tr>}</tbody></table></div>
        <div className="mt-3 flex items-center justify-between"><button className={ghost} disabled={f.page <= 1} onClick={() => setF({ ...f, page: f.page - 1 })}>Previous</button><span className="text-sm">Page {f.page} / {pages}</span><button className={ghost} disabled={f.page >= pages} onClick={() => setF({ ...f, page: f.page + 1 })}>Next</button></div>
      </Card>
      {open && <Detail lead={open} onClose={() => { setOpen(null); load(); }} />}
    </div>
  );
}
function Detail({ lead, onClose }: { lead: any; onClose: () => void }) {
  const { api } = useAdmin(); const [l, setL] = useState(lead); const [note, setNote] = useState(""); const [err, setErr] = useState("");
  const save = async (p: object) => { try { setL(await api(`/api/admin/leads/${l.id}`, "PATCH", p)); setErr(""); } catch (e) { setErr("Save failed"); } };
  const A = { ...(l.first || {}), ...{} }; const last = l.attribution || {};
  return (
    <div role="dialog" aria-modal="true" aria-label="Lead detail" className="fixed inset-0 z-50 flex justify-end bg-black/40">
      <div className="h-full w-full max-w-2xl overflow-y-auto bg-white p-4 sm:p-6">
        <div className="flex items-center justify-between"><h2 className="text-lg font-extrabold text-[#0b2545]">{l.name}</h2><button className={ghost} onClick={onClose}>Close</button></div>
        {l.duplicate && <p className="mt-2 rounded bg-yellow-100 p-2 text-sm">Flagged as duplicate (same phone as an earlier lead).</p>}
        <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">{[["Phone", l.phone], ["Received", new Date(l.createdAt).toLocaleString()], ["Pickup", l.pickup], ["Destination", l.destination], ["Move date", l.date], ["Property", l.property], ["Lorry", l.lorry], ["Helpers", l.helpers], ["Language", l.lang], ["Device / browser", `${l.device} / ${l.browser}`], ["Headline variant", l.headline || "-"]].map(([k, v]) => <div key={k as string}><dt className="text-gray-500">{k}</dt><dd className="font-semibold break-words">{v as string}</dd></div>)}</dl>
        <p className="mt-2 text-sm"><span className="text-gray-500">Customer requirements:</span> {l.requirements || "-"}</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <label className="text-sm font-semibold">Status<select className={inp} value={l.status} onChange={(e) => save({ status: e.target.value })}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></label>
          <label className="text-sm font-semibold">Owner<input className={inp} defaultValue={l.owner} onBlur={(e) => e.target.value !== l.owner && save({ owner: e.target.value })} /></label>
          <label className="text-sm font-semibold">Follow-up<input type="date" className={inp} value={l.followUp || ""} onChange={(e) => save({ followUp: e.target.value })} /></label>
        </div>
        <p role="alert" className="text-sm text-red-700">{err}</p>
        <h3 className="mt-4 font-bold">Tracking (last touch)</h3>
        <KV o={{ landing: l.landingUrl, referrer: l.referrer, ...last }} />
        <h3 className="mt-4 font-bold">First touch</h3><KV o={A} />
        <h3 className="mt-4 font-bold">Internal notes</h3>
        <ul className="mt-1 grid gap-1 text-sm">{(Array.isArray(l.notes) ? l.notes : []).map((n: any, i: number) => <li key={i} className="rounded bg-gray-50 p-2"><b>{n.by}</b> · {new Date(n.at).toLocaleString()}<br />{n.text}</li>)}</ul>
        <div className="mt-2 flex gap-2"><textarea className={inp} rows={2} aria-label="Add note" value={note} onChange={(e) => setNote(e.target.value)} /><button className={primary} disabled={!note.trim()} onClick={() => { save({ note }); setNote(""); }}>Add</button></div>
        <h3 className="mt-4 font-bold">Activity</h3>
        <ul className="mt-1 grid gap-1 text-xs text-gray-600">{[...(l.activity || [])].reverse().map((a: any, i: number) => <li key={i}>{new Date(a.at).toLocaleString()} · {a.by} · {a.text}</li>)}</ul>
      </div>
    </div>
  );
}
function KV({ o }: { o: Record<string, string> }) {
  const e = Object.entries(o).filter(([, v]) => v);
  return e.length ? <dl className="mt-1 grid gap-1 text-xs sm:grid-cols-2">{e.map(([k, v]) => <div key={k} className="break-all"><dt className="inline text-gray-500">{k}: </dt><dd className="inline font-semibold">{v}</dd></div>)}</dl> : <p className="text-sm text-gray-500">None captured.</p>;
}
