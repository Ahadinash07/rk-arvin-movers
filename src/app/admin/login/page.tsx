"use client";
import { useState } from "react";
export default function Login() {
  const [err, setErr] = useState(""); const [need2fa, setNeed] = useState(false); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); if (busy) return; setBusy(true); setErr("");
    const fd = new FormData(e.currentTarget);
    const r = await fetch("/api/auth/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: fd.get("email"), password: fd.get("password"), code: fd.get("code") || undefined }) });
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    if (r.ok) { location.href = "/admin"; return; }
    if (d.need2fa) setNeed(true);
    setErr(r.status === 429 ? "Too many attempts. Try again later." : d.need2fa && !d.error ? "Enter your 6-digit code." : "Invalid credentials.");
  }
  const inp = "mt-1 w-full min-h-12 rounded-lg border border-gray-300 px-3";
  return (
    <main className="mx-auto flex min-h-screen max-w-sm items-center px-4">
      <form onSubmit={submit} className="w-full rounded-2xl bg-white p-6 shadow">
        <h1 className="text-xl font-extrabold text-[#0b2545]">RK ARVIN Admin</h1>
        <label className="mt-4 block text-sm font-semibold">Email<input name="email" type="email" autoComplete="username" required className={inp} /></label>
        <label className="mt-3 block text-sm font-semibold">Password<input name="password" type="password" autoComplete="current-password" required className={inp} /></label>
        {need2fa && <label className="mt-3 block text-sm font-semibold">2FA code<input name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} className={inp} /></label>}
        <p role="alert" className="mt-3 min-h-5 text-sm text-red-700">{err}</p>
        <button disabled={busy} className="btn btn-orange mt-2 w-full disabled:opacity-60">{busy ? "Signing in…" : "Sign in"}</button>
      </form>
    </main>
  );
}
