/** The backend reports every failure as {"error": {code, message, details?, request_id}}. */

interface FieldDetail {
  field?: string | null
  message?: string
}

interface ErrorEnvelope {
  error?: {
    code?: string
    message?: string
    details?: unknown
    request_id?: string
  }
}

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly details: unknown
  readonly requestId?: string

  constructor(status: number, code: string, message: string, details?: unknown, requestId?: string) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.code = code
    this.details = details
    this.requestId = requestId
  }

  static async fromResponse(res: Response): Promise<ApiError> {
    let body: ErrorEnvelope = {}
    try {
      body = (await res.json()) as ErrorEnvelope
    } catch {
      // Non-JSON error (proxy page, gateway timeout...): fall back to a generic message.
    }
    const err = body.error ?? {}
    return new ApiError(
      res.status,
      err.code ?? `http_${res.status}`,
      err.message ?? defaultMessage(res.status),
      err.details,
      err.request_id ?? res.headers.get("x-request-id") ?? undefined
    )
  }

  /** Field-level validation messages keyed by field name, e.g. {"email": "..."}. */
  fieldErrors(): Record<string, string> {
    if (!Array.isArray(this.details)) return {}
    const out: Record<string, string> = {}
    for (const item of this.details as FieldDetail[]) {
      const field = item.field?.split(".").pop()
      if (field && item.message && !(field in out)) out[field] = item.message
    }
    return out
  }

  /** For AI rate limits: when the assistant can be used again. */
  get retryAt(): Date | null {
    const raw = (this.details as { retry_at?: string } | undefined)?.retry_at
    return raw ? new Date(raw) : null
  }
}

function defaultMessage(status: number): string {
  if (status === 401) return "Your session has ended. Please sign in again."
  if (status === 403) return "You don't have permission to do that."
  if (status === 404) return "We couldn't find what you were looking for."
  if (status === 429) return "Too many attempts. Please wait a moment and try again."
  if (status >= 500) return "Something went wrong on our side. Please try again in a moment."
  return "Something went wrong. Please try again."
}

/** A user-friendly message for any thrown value. */
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message
  if (error instanceof TypeError) return "We couldn't reach the server. Check your connection and try again."
  return "Something went wrong. Please try again."
}
