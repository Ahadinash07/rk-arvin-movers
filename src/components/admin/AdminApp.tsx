"use client";
import { useCallback, useMemo, useState } from "react";
import Dashboard from "./Dashboard";
import Leads from "./Leads";
import Content from "./Content";
import MediaTab from "./Media";
import { Account, UsersTab } from "./Users";
import { Ctx, ghost, type Me } from "./ui";
const TABS: { id: string; label: string; roles: Me["role"][] }[] = [
  { id: "dash", label: "Dashboard", roles: ["admin", "sales"] }, { id: "leads", label: "Leads", roles: ["admin", "sales"] },
  { id: "content", label: "Content", roles: ["admin", "editor"] }, { id: "media", label: "Media", roles: ["admin", "editor"] },
  { id: "users", label: "Users & privacy", roles: ["admin"] }, { id: "account", label: "My account", roles: ["admin", "editor", "sales"] },
];
export default function AdminApp({ user, csrf }: { user: Me; csrf: string }) {
  const tabs = TABS.filter((t) => t.roles.includes(user.role));
  const [tab, setTab] = useState(tabs[0].id);
  const api = useCallback(async (path: string, method = "GET", body?: unknown) => {
    const r = await fetch(path, { method, headers: { "content-type": "application/json", "x-csrf-token": csrf }, body: body === undefined ? undefined : JSON.stringify(body) });
    if (r.status === 401) { location.href = "/admin/login"; throw new Error("Session expired"); }
    const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || `Error ${r.status}`); return d;
  }, [csrf]);
  (api as any).csrf = csrf;
  const value = useMemo(() => ({ me: user, api }), [user, api]);
  return (
    <Ctx.Provider value={value}>
      <div className="min-h-screen md:flex">
        <aside className="bg-[#0b2545] text-white md:sticky md:top-0 md:h-screen md:w-56 md:shrink-0">
          <div className="flex items-center justify-between p-3 md:block"><p className="font-extrabold">RK ARVIN <span className="text-[#f26b0f]">Admin</span></p><p className="hidden text-xs text-white/70 md:block">{user.email} · {user.role}</p>
            <button className="text-xs underline md:mt-2" onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); location.href = "/admin/login"; }}>Sign out</button></div>
          <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-2 pb-2 md:block md:overflow-visible">{tabs.map((t) => <button key={t.id} onClick={() => setTab(t.id)} aria-current={tab === t.id ? "page" : undefined} className={`min-h-11 shrink-0 rounded-lg px-3 text-left text-sm font-semibold md:mb-1 md:block md:w-full ${tab === t.id ? "bg-[#f26b0f]" : "hover:bg-white/10"}`}>{t.label}</button>)}</nav>
        </aside>
        <main className="min-w-0 flex-1 p-3 sm:p-5"><h1 className="sr-only">Admin</h1>
          {tab === "dash" && <Dashboard />}{tab === "leads" && <Leads />}{tab === "content" && <Content />}{tab === "media" && <MediaTab />}{tab === "users" && <UsersTab />}{tab === "account" && <Account />}
        </main>
      </div>
    </Ctx.Provider>
  );
}
