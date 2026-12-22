"use client";
import { useCallback, useEffect, useState } from "react";
import { Card, danger, inp, primary, useAdmin } from "./ui";

function usageFor(id: string, doc: any): string[] {
  if (!doc) return [];
  const img = doc.settings?.images || {};
  const tags: string[] = [];
  if (img.heroDesktop === id) tags.push("Hero (Desktop)");
  if (img.heroMobile === id) tags.push("Hero (Mobile)");
  if (img.about === id) tags.push("About");
  const vNames = ["1-Ton Lorry", "3-Ton Lorry", "5-Ton Lorry", "Box Truck"];
  (img.vehicles || []).forEach((v: string, i: number) => {
    if (v === id) tags.push(vNames[i] || `Vehicle ${i + 1}`);
  });
  if (img.areas === id) tags.push("Areas Background");
  if (img.cta === id) tags.push("Final CTA");
  if ((doc.gallery || []).some((g: any) => g.mediaId === id)) tags.push("Gallery");
  return tags;
}

export default function MediaTab() {
  const { api, me } = useAdmin();
  const [list, setList] = useState<any[]>([]);
  const [content, setContent] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const [m, c] = await Promise.all([api("/api/admin/media"), api("/api/admin/content").catch(() => null)]);
    setList(m);
    setContent(c);
  }, [api]);

  useEffect(() => {
    load();
  }, [load]);

  const csrf = (api as any).csrf as string;

  async function upload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    const r = await fetch("/api/admin/media", { method: "POST", headers: { "x-csrf-token": csrf }, body: new FormData(e.currentTarget) });
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) setMsg(d.error || "Upload failed");
    else {
      setMsg(`Uploaded: converted to WebP, ${(d.bytes / 1024).toFixed(0)}KB`);
      (e.target as HTMLFormElement).reset();
      load();
    }
  }

  const canEdit = me.role !== "sales";

  return (
    <div className="grid gap-4">
      {canEdit && (
        <Card title="Upload image to library">
          <form onSubmit={upload} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
            <input className={inp} type="file" name="file" accept="image/jpeg,image/png,image/webp" required aria-label="Image file" />
            <input className={inp} name="alt" placeholder="Alt text (describe the image)" maxLength={200} aria-label="Alt text" />
            <button className={primary} disabled={busy}>{busy ? "Processing…" : "Upload"}</button>
          </form>
          <p className="mt-2 text-xs text-gray-500">
            Tip: You can also upload &amp; replace images directly inside each section under <b>Content</b> (Hero, About, Vehicles, Gallery, Areas, Final CTA). Images are auto-converted to WebP under 150KB.
          </p>
          <p role="status" className="mt-1 text-sm font-medium text-[#0b2545]">{msg}</p>
        </Card>
      )}
      <Card title={`Media library (${list.length})`}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((m) => {
            const usedIn = [...new Set([...usageFor(m.id, content?.draft), ...usageFor(m.id, content?.published)])];
            return (
              <div key={m.id} className="flex flex-col rounded-xl border border-slate-200 bg-white p-2.5 text-sm shadow-sm">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-slate-100">
                  <img src={`/media/${m.file}`} alt={m.alt?.en || ""} className="h-full w-full object-cover" />
                </div>
                <p className="mt-1.5 text-xs font-medium text-gray-500">
                  {m.width}×{m.height} · {(m.bytes / 1024).toFixed(0)}KB
                </p>
                {usedIn.length > 0 ? (
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {usedIn.map((u) => (
                      <span key={u} className="rounded-full bg-orange-50 px-2 py-0.5 text-[10px] font-bold text-[#b84a07] ring-1 ring-orange-200">
                        {u}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1.5 text-[10px] font-semibold text-gray-400">Not used anywhere</p>
                )}
                {canEdit && (
                  <div className="mt-2 grid gap-1.5">
                    <input
                      className={inp}
                      aria-label="Alt EN"
                      defaultValue={m.alt?.en}
                      placeholder="Alt text (English)"
                      onBlur={(e) => api(`/api/admin/media/${m.id}`, "PATCH", { en: e.target.value, ms: m.alt?.ms }).then(load)}
                    />
                    <input
                      className={inp}
                      aria-label="Alt BM"
                      defaultValue={m.alt?.ms}
                      placeholder="Alt text (BM)"
                      onBlur={(e) => api(`/api/admin/media/${m.id}`, "PATCH", { en: m.alt?.en, ms: e.target.value }).then(load)}
                    />
                    <button
                      type="button"
                      disabled={usedIn.length > 0}
                      title={usedIn.length > 0 ? `Remove from ${usedIn.join(", ")} first` : "Delete image"}
                      className={`${danger} mt-0.5 w-full`}
                      onClick={async () => {
                        if (confirm("Delete this image?")) {
                          try {
                            await api(`/api/admin/media/${m.id}`, "DELETE");
                            load();
                          } catch (e) {
                            setMsg((e as Error).message);
                          }
                        }
                      }}
                    >
                      {usedIn.length > 0 ? "In use" : "Delete"}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
          {list.length === 0 && <p className="text-sm text-gray-500">No images yet.</p>}
        </div>
      </Card>
    </div>
  );
}
