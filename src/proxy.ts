import { type NextRequest, NextResponse } from "next/server"

import { REFRESH_COOKIE } from "@/lib/session-cookies"

const PROTECTED = ["/dashboard", "/projects", "/settings", "/admin"]
const GUEST_ONLY = ["/login", "/register"]

/**
 * Optimistic route guard based on the session cookie. The backend still authorizes every request;
 * this only avoids rendering private pages for signed-out visitors (and vice versa).
 */
export function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl
  const signedIn = req.cookies.has(REFRESH_COOKIE)

  if (!signedIn && PROTECTED.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    const url = new URL("/login", req.url)
    url.searchParams.set("next", `${pathname}${search}`)
    return NextResponse.redirect(url)
  }
  if (signedIn && GUEST_ONLY.includes(pathname)) {
    return NextResponse.redirect(new URL("/dashboard", req.url))
  }
  return NextResponse.next()
}

export const config = {
  matcher: ["/dashboard/:path*", "/projects/:path*", "/settings/:path*", "/admin/:path*", "/login", "/register"],
}
