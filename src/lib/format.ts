import { differenceInCalendarDays, format, formatDistanceToNowStrict, parseISO } from "date-fns"

/** "20 Dec 2026" */
export function formatDate(value: string | null | undefined): string {
  if (!value) return "—"
  return format(parseISO(value), "d MMM yyyy")
}

/** "20 Dec 2026, 09:42" */
export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—"
  return format(parseISO(value), "d MMM yyyy, HH:mm")
}

/** "3 days ago" */
export function fromNow(value: string | null | undefined): string {
  if (!value) return "Never"
  return formatDistanceToNowStrict(parseISO(value), { addSuffix: true })
}

/** Human description of a deadline relative to today. */
export function deadlineHint(deadline: string | null): { label: string; tone: "muted" | "warning" | "danger" } {
  if (!deadline) return { label: "No deadline", tone: "muted" }
  const days = differenceInCalendarDays(parseISO(deadline), new Date())
  if (days < 0) return { label: `${Math.abs(days)} day${days === -1 ? "" : "s"} overdue`, tone: "danger" }
  if (days === 0) return { label: "Due today", tone: "warning" }
  if (days === 1) return { label: "Due tomorrow", tone: "warning" }
  if (days <= 14) return { label: `Due in ${days} days`, tone: "warning" }
  return { label: `Due in ${days} days`, tone: "muted" }
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase() || "?"
}

export function greeting(date = new Date()): string {
  const hour = date.getHours()
  if (hour < 12) return "Good morning"
  if (hour < 18) return "Good afternoon"
  return "Good evening"
}
