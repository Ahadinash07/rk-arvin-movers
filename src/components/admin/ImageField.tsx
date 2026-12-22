"use client";
import { useRef, useState } from "react";
import { ghost, primary, useAdmin } from "./ui";

export type MediaItem = {
  id: string;
  file: string;
  width: number;
  height: number;
  bytes: number;
  alt: { en: string; ms: string };
};

export default function ImageField({
  label,
  hint,
  value,
  mediaList,
  onChange,
  onUploaded,
  allowRemove = true,
  aspect = "aspect-[4/3]",
}: {
  label: string;
  hint?: string;
  value?: string;
  mediaList: MediaItem[];
  onChange: (id: string) => void;
  onUploaded: (item: MediaItem) => void;
  allowRemove?: boolean;
  aspect?: string;
}) {
  const { api } = useAdmin();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);

  const selected = value ? mediaList.find((m) => m.id === value) : undefined;
  const csrf = (api as unknown as { csrf: string }).csrf;

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError("");
    setStatus("Optimizing & uploading…");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("alt", label);
      const r = await fetch("/api/admin/media", {
        method: "POST",
        headers: { "x-csrf-token": csrf },
        body: fd,
      });
      const d = await r.json().catch(() => ({}));
      if (r.status === 401) {
        location.href = "/admin/login";
        return;
      }
      if (!r.ok) throw new Error(d.error || `Upload failed (${r.status})`);
      onUploaded(d as MediaItem);
      onChange((d as MediaItem).id);
      setStatus(`Uploaded & selected (${((d as MediaItem).bytes / 1024).toFixed(0)}KB WebP)`);
      setPickerOpen(false);
    } catch (err) {
      setError((err as Error).message);
      setStatus("");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-bold text-[#0b2545]">{label}</p>
          {hint && <p className="text-xs text-gray-500">{hint}</p>}
        </div>
        {selected && (
          <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-gray-600 ring-1 ring-slate-200">
            {selected.width}×{selected.height} · {(selected.bytes / 1024).toFixed(0)}KB
          </span>
        )}
      </div>

      <div className="mt-2.5 grid gap-3 sm:grid-cols-[160px_1fr] sm:items-center">
        <div className={`relative ${aspect} w-full overflow-hidden rounded-lg border border-slate-200 bg-white sm:w-40`}>
          {selected ? (
            <img
              src={`/media/${selected.file}`}
              alt={selected.alt?.en || label}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center p-2 text-center text-xs text-gray-400">
              <span>No image</span>
              <span className="mt-0.5 text-[10px]">Default shown</span>
            </div>
          )}
        </div>

        <div className="grid gap-2">
          <div className="flex flex-wrap gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleFile}
            />
            <button
              type="button"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
              className={`${primary} !min-h-10 !px-3.5 text-xs`}
            >
              {busy ? "Uploading…" : selected ? "Upload & replace" : "Upload photo"}
            </button>
            <button
              type="button"
              onClick={() => setPickerOpen((v) => !v)}
              className={`${ghost} !min-h-10 !px-3 text-xs`}
            >
              {pickerOpen ? "Hide library" : `Choose from library (${mediaList.length})`}
            </button>
            {allowRemove && selected && (
              <button
                type="button"
                onClick={() => {
                  onChange("");
                  setStatus("Removed — click Save draft & Publish to apply.");
                }}
                className={`${ghost} !min-h-10 !px-3 text-xs text-red-700 hover:bg-red-50`}
              >
                Remove
              </button>
            )}
          </div>
          {status && <p className="text-xs font-medium text-emerald-700">{status}</p>}
          {error && <p className="text-xs font-medium text-red-700">{error}</p>}
          {!status && !error && (
            <p className="text-[11px] text-gray-500">
              JPEG, PNG or WebP (max 8MB). Auto-converted to WebP under 150KB.
            </p>
          )}
        </div>
      </div>

      {pickerOpen && (
        <div className="mt-3 rounded-lg border border-slate-200 bg-white p-2.5">
          {mediaList.length === 0 ? (
            <p className="py-3 text-center text-xs text-gray-500">No photos in library yet — click Upload photo above.</p>
          ) : (
            <div className="grid max-h-64 grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3 lg:grid-cols-4">
              {mediaList.map((m) => {
                const isActive = m.id === value;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      onChange(m.id);
                      setPickerOpen(false);
                      setStatus("Selected — click Save draft & Publish to apply.");
                    }}
                    className={`group relative overflow-hidden rounded-lg border-2 text-left transition ${
                      isActive ? "border-[#f26b0f] ring-2 ring-[#f26b0f]/25" : "border-slate-200 hover:border-[#0b2545]"
                    }`}
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                      <img src={`/media/${m.file}`} alt={m.alt?.en || ""} className="h-full w-full object-cover" />
                    </div>
                    <p className="truncate px-1.5 py-1 text-[10px] font-semibold text-gray-700">
                      {m.alt?.en || m.file.slice(0, 8)}
                    </p>
                    {isActive && (
                      <span className="absolute right-1 top-1 rounded-full bg-[#f26b0f] px-1.5 py-0.5 text-[10px] font-bold text-white shadow">
                        Selected
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
