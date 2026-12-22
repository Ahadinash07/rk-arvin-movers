"use client";
import { createContext, useContext } from "react";
export type Me = { id: string; email: string; name: string; role: "admin" | "editor" | "sales"; totp: boolean };
export const Ctx = createContext<{ me: Me; api: (path: string, method?: string, body?: unknown) => Promise<any> }>(null as never);
export const useAdmin = () => useContext(Ctx);
export const inp = "w-full min-h-11 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm";
export const btn = "inline-flex min-h-11 items-center justify-center rounded-lg px-4 py-2 text-sm font-bold";
export const primary = `${btn} bg-[#f26b0f] text-white hover:bg-[#c2540a] disabled:opacity-50`;
export const ghost = `${btn} border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50`;
export const danger = `${btn} bg-red-600 text-white hover:bg-red-700 disabled:opacity-50`;
export function Card({ title, children, right }: { title?: string; children: React.ReactNode; right?: React.ReactNode }) {
  return <section className="rounded-xl bg-white p-4 shadow-sm">{(title || right) && <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="font-bold text-[#0b2545]">{title}</h2>{right}</div>}{children}</section>;
}
