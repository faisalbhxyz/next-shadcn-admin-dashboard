import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { AUTH_COOKIE_NAME, verifyAuthToken } from "@/lib/auth";

const LOGIN_PATH = "/auth/v2/login";
const REGISTER_PATH = "/auth/v2/register";

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const isDashboard = pathname === "/dashboard" || pathname.startsWith("/dashboard/");
  const isAuthPage = pathname.startsWith("/auth/");
  const isProtectedApi = pathname.startsWith("/api/ecommerce/");

  if (!isDashboard && !isAuthPage && !isProtectedApi) {
    return NextResponse.next();
  }

  const token = req.cookies.get(AUTH_COOKIE_NAME)?.value ?? null;
  const session = token ? await verifyAuthToken(token) : null;
  const isAuthed = Boolean(session);

  if ((isDashboard || isProtectedApi) && !isAuthed) {
    const url = req.nextUrl.clone();
    url.pathname = LOGIN_PATH;
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (isAuthPage && isAuthed && (pathname === LOGIN_PATH || pathname === REGISTER_PATH)) {
    const url = req.nextUrl.clone();
    url.pathname = "/dashboard/ecommerce";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/auth/:path*", "/api/ecommerce/:path*"],
};

