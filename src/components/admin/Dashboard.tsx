"use client";
import { useEffect, useState } from "react";
import { Card, useAdmin } from "./ui";
type Row = { k: string; v: number };
export default function Dashboard() {
  const { api } = useAdmin(); const [s, setS] = useState<any>(null);
  useEffect(() => { api("/api/admin/stats").then(setS); }, [api]);
  if (!s) return <p>Loading…</p>;
  const List = ({ t, rows }: { t: string; rows: Row[] }) => { const max = Math.max(1, ...rows.map((r) => r.v)); return (
    <Card title={t}>{rows.length === 0 ? <p className="text-sm text-gray-500">No data yet.</p> : <ul className="grid gap-2">{rows.map((r) => <li key={r.k} className="text-sm"><div className="flex justify-between gap-2"><span className="truncate">{r.k}</span><b>{r.v}</b></div><div className="h-2 rounded bg-gray-100"><div className="h-2 rounded bg-[#f26b0f]" style={{ width: `${(r.v / max) * 100}%` }} /></div></li>)}</ul>}</Card>); };
  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[["Today", s.today], ["This week", s.week], ["This month", s.month], ["All time", s.total]].map(([l, v]) => <div key={l} className="rounded-xl bg-white p-4 shadow-sm"><p className="text-sm text-gray-500">{l}</p><p className="text-3xl font-extrabold text-[#0b2545]">{v}</p></div>)}</div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4"><List t="By source" rows={s.bySource} /><List t="By campaign" rows={s.byCampaign} /><List t="By page" rows={s.byPage} /><List t="By status" rows={s.byStatus} /></div>
    </div>
  );
}
