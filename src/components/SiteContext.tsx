"use client";
import { createContext, useContext } from "react";
import type { Dict } from "@/lib/content";
import type { PublicSettings } from "@/lib/public";
import { links, type Lang } from "@/lib/site";
type V = { lang: Lang; c: Dict; s: PublicSettings };
const Ctx = createContext<V | null>(null);
export function SiteProvider({ value, children }: { value: V; children: React.ReactNode }) { return <Ctx.Provider value={value}>{children}</Ctx.Provider>; }
export function useSite() { const v = useContext(Ctx)!; return { ...v, ...links(v.s, v.lang) }; }
