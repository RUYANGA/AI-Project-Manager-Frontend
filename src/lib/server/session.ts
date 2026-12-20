import "server-only"

import type { NextResponse } from "next/server"

import { ACCESS_COOKIE, REFRESH_COOKIE } from "@/lib/session-cookies"

export const BACKEND_URL = (process.env.BACKEND_URL ?? "http://localhost:8000").replace(/\/+$/, "")
export const API_PREFIX = "/api/v1"

export interface TokenPair {
  access_token: string
  refresh_token: string
  expires_in: number
}

const secure = process.env.NODE_ENV === "production"

/** Seconds until the JWT expires, read from its payload (signature is verified by the backend). */
function secondsUntilExpiry(token: string, fallback: number): number {
  try {
    const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8")) as { exp?: number }
    if (typeof payload.exp === "number") return Math.max(0, payload.exp - Math.floor(Date.now() / 1000))
  } catch {
    // Malformed token: use the fallback lifetime.
  }
  return fallback
}

export function setSessionCookies(res: NextResponse, tokens: TokenPair): void {
  const base = { httpOnly: true, secure, sameSite: "lax" as const, path: "/" }
  res.cookies.set(ACCESS_COOKIE, tokens.access_token, { ...base, maxAge: tokens.expires_in })
  res.cookies.set(REFRESH_COOKIE, tokens.refresh_token, {
    ...base,
    maxAge: secondsUntilExpiry(tokens.refresh_token, 7 * 24 * 3600),
  })
}

export function clearSessionCookies(res: NextResponse): void {
  for (const name of [ACCESS_COOKIE, REFRESH_COOKIE]) {
    res.cookies.set(name, "", { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: 0 })
  }
}
