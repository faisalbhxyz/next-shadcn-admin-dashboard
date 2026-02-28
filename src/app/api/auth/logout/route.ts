import { NextResponse } from "next/server";

import { AUTH_COOKIE, getAuthCookieOptions } from "@/lib/auth-cookies";

export async function POST() {
  const res = NextResponse.json({ ok: true }, { status: 200 });
  res.cookies.set(AUTH_COOKIE, "", getAuthCookieOptions(0));
  return res;
}

