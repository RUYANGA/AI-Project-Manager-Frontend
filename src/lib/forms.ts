import type { FieldValues, Path, UseFormReturn } from "react-hook-form"

import { ApiError } from "@/lib/api/errors"

/**
 * Show backend validation errors next to the matching fields.
 * Returns true when at least one field was marked, so callers can skip a generic banner.
 */
export function applyServerErrors<T extends FieldValues>(form: UseFormReturn<T>, error: unknown): boolean {
  if (!(error instanceof ApiError)) return false
  const fields = error.fieldErrors()
  let applied = false
  for (const [field, message] of Object.entries(fields)) {
    if (field in form.getValues()) {
      form.setError(field as Path<T>, { type: "server", message })
      applied = true
    }
  }
  return applied
}

export function safeNext(next: string | string[] | undefined, fallback = "/dashboard"): string {
  const value = Array.isArray(next) ? next[0] : next
  // Only allow same-site relative paths, never "//evil.com" or absolute URLs.
  return value && value.startsWith("/") && !value.startsWith("//") ? value : fallback
}

export function firstParam(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? ""
}
