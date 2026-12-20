/**
 * Backend-for-frontend proxy: /api/backend/<path> → FastAPI /api/v1/<path>.
 *
 * - The session lives in httpOnly cookies; this handler turns it into an Authorization header,
 *   so access and refresh tokens are never exposed to browser JavaScript.
 * - Token responses (login, change password) are stored as cookies and stripped from the body.
 * - An expired access token is refreshed once, transparently, and the request retried.
 * - State-changing requests from another origin are rejected (CSRF protection on top of SameSite).
 */
import { type NextRequest, NextResponse } from "next/server"

import { ACCESS_COOKIE, REFRESH_COOKIE } from "@/lib/session-cookies"
import {
  API_PREFIX,
  BACKEND_URL,
  clearSessionCookies,
  setSessionCookies,
  type TokenPair,
} from "@/lib/server/session"

/** Endpoints whose successful response is a token pair to keep server-side. */
const TOKEN_ENDPOINTS = new Set(["auth/login", "auth/change-password"])

/** Endpoints where a 401 means "wrong credentials", not "session expired": never refresh for them. */
const NO_REFRESH = new Set([
  "auth/login",
  "auth/register",
  "auth/verify-email",
  "auth/resend-otp",
  "auth/forgot-password",
  "auth/verify-otp",
  "auth/reset-password",
])

/** Only the proxy itself may refresh tokens. */
const BLOCKED = new Set(["auth/refresh"])

const PASS_THROUGH_HEADERS = ["content-type", "retry-after", "x-request-id", "www-authenticate", "x-conversation-id"]

function errorJson(status: number, code: string, message: string) {
  return NextResponse.json({ error: { code, message } }, { status })
}

function isCrossSite(req: NextRequest): boolean {
  if (req.method === "GET" || req.method === "HEAD") return false
  const origin = req.headers.get("origin")
  if (!origin) return false
  try {
    return new URL(origin).host !== req.headers.get("host")
  } catch {
    return true
  }
}

async function forward(req: NextRequest, url: string, body: string | undefined, accessToken?: string) {
  const headers = new Headers({ Accept: "application/json" })
  const contentType = req.headers.get("content-type")
  if (contentType) headers.set("Content-Type", contentType)
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`)
  const forwardedFor = req.headers.get("x-forwarded-for")
  if (forwardedFor) headers.set("X-Forwarded-For", forwardedFor)
  const language = req.headers.get("accept-language")
  if (language) headers.set("Accept-Language", language)
  // Lets the assistant remember the conversation (the backend ties it to the signed-in user).
  const conversation = req.headers.get("x-conversation-id")
  if (conversation) headers.set("X-Conversation-ID", conversation)
  return fetch(url, { method: req.method, headers, body, cache: "no-store", redirect: "manual" })
}

async function refreshTokens(refreshToken: string): Promise<TokenPair | null> {
  try {
    const res = await fetch(`${BACKEND_URL}${API_PREFIX}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
      cache: "no-store",
    })
    return res.ok ? ((await res.json()) as TokenPair) : null
  } catch {
    return null
  }
}

async function handle(req: NextRequest, ctx: RouteContext<"/api/backend/[...path]">) {
  const { path } = await ctx.params
  const endpoint = path.join("/")

  if (BLOCKED.has(endpoint)) return errorJson(404, "not_found", "Not found.")
  if (isCrossSite(req)) return errorJson(403, "cross_site_request", "Cross-site requests are not allowed.")

  const url = `${BACKEND_URL}${API_PREFIX}/${endpoint}${req.nextUrl.search}`
  const body = req.method === "GET" || req.method === "HEAD" ? undefined : await req.text()
  const refreshToken = req.cookies.get(REFRESH_COOKIE)?.value
  let accessToken = req.cookies.get(ACCESS_COOKIE)?.value

  let refreshed: TokenPair | null = null
  let sessionEnded = false
  let upstream: Response

  try {
    // No access cookie but a refresh cookie: the access token simply expired, renew it first.
    if (!accessToken && refreshToken && !NO_REFRESH.has(endpoint)) {
      refreshed = await refreshTokens(refreshToken)
      accessToken = refreshed?.access_token
      sessionEnded = refreshed === null
    }
    upstream = await forward(req, url, body, accessToken)
    if (upstream.status === 401 && refreshToken && !refreshed && !NO_REFRESH.has(endpoint)) {
      refreshed = await refreshTokens(refreshToken)
      if (refreshed) upstream = await forward(req, url, body, refreshed.access_token)
      else sessionEnded = true
    }
  } catch {
    return errorJson(
      502,
      "backend_unreachable",
      "We couldn't reach the server. Please check your connection and try again."
    )
  }

  // Login / change password: keep the tokens in cookies, hand the browser only a confirmation.
  if (TOKEN_ENDPOINTS.has(endpoint) && upstream.ok) {
    const tokens = (await upstream.json()) as TokenPair
    const res = NextResponse.json({ ok: true })
    setSessionCookies(res, tokens)
    return res
  }

  const headers = new Headers()
  for (const name of PASS_THROUGH_HEADERS) {
    const value = upstream.headers.get(name)
    if (value) headers.set(name, value)
  }
  const hasBody = upstream.status !== 204 && upstream.status !== 304
  const res = new NextResponse(hasBody ? upstream.body : null, { status: upstream.status, headers })

  if (endpoint === "auth/logout" || sessionEnded) clearSessionCookies(res)
  else if (refreshed) setSessionCookies(res, refreshed)
  return res
}

export const GET = handle
export const POST = handle
export const PATCH = handle
export const PUT = handle
export const DELETE = handle
