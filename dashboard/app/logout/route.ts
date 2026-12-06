import { NextResponse } from "next/server";
import { apiBase } from "@/lib/proxy";
import { revokeCurrentWebDevice } from "@/lib/logout-server";
import { sessionCookieName, sessionCookieOptions } from "@/lib/session";

export async function POST(req: Request) {
  const cookieHeader = req.headers.get("cookie") ?? "";
  try {
    await revokeCurrentWebDevice(apiBase(), cookieHeader);
  } catch {
    /* still clear the browser cookie */
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(sessionCookieName, "", sessionCookieOptions(0));
  return res;
}