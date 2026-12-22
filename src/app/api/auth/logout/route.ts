import { NextResponse } from "next/server";
import { cookieHeader, destroySession } from "@/lib/auth";
export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin || new URL(origin).host !== req.headers.get("host")) return NextResponse.json({ error: "bad origin" }, { status: 403 });
  await destroySession(req.headers.get("cookie"));
  return NextResponse.json({ ok: true }, { headers: { "set-cookie": cookieHeader("", 0) } });
}
