import { ApiError } from "./errors"

type Query = Record<string, string | number | boolean | null | undefined>

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE"
  body?: unknown
  query?: Query
  signal?: AbortSignal
  headers?: Record<string, string>
}

/**
 * Calls the FastAPI backend through this app's /api/backend route, which attaches the session
 * from httpOnly cookies. Tokens never reach browser JavaScript.
 */
export async function api<T>(
  path: string,
  { method = "GET", body, query, signal, headers }: RequestOptions = {},
): Promise<T> {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== "") params.set(key, String(value))
  }
  const qs = params.toString()
  const res = await fetch(`/api/backend/${path.replace(/^\//, "")}${qs ? `?${qs}` : ""}`, {
    method,
    signal,
    headers: { ...(body === undefined ? {} : { "Content-Type": "application/json" }), ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
    credentials: "same-origin",
  })
  if (!res.ok) throw await ApiError.fromResponse(res)
  if (res.status === 204) return undefined as T
  return (await res.json()) as T
}
