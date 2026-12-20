import type { ProjectPriority, ProjectStatus } from "@/lib/api/types"

export const APP_NAME = "AI Project Manager"

export const STATUS_OPTIONS: { value: ProjectStatus; label: string }[] = [
  { value: "planned", label: "Planned" },
  { value: "in_progress", label: "In progress" },
  { value: "on_hold", label: "On hold" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
]

export const PRIORITY_OPTIONS: { value: ProjectPriority; label: string }[] = [
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
]

export const STATUS_LABEL = Object.fromEntries(STATUS_OPTIONS.map((o) => [o.value, o.label])) as Record<
  ProjectStatus,
  string
>
export const PRIORITY_LABEL = Object.fromEntries(PRIORITY_OPTIONS.map((o) => [o.value, o.label])) as Record<
  ProjectPriority,
  string
>

/** Tailwind classes per status: a soft tinted pill with a coloured dot. */
export const STATUS_STYLE: Record<ProjectStatus, { pill: string; dot: string; chart: string }> = {
  planned: { pill: "bg-sky-500/10 text-sky-700 dark:text-sky-300", dot: "bg-sky-500", chart: "#0ea5e9" },
  in_progress: {
    pill: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300",
    dot: "bg-indigo-500",
    chart: "#6366f1",
  },
  on_hold: {
    pill: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
    dot: "bg-amber-500",
    chart: "#f59e0b",
  },
  completed: {
    pill: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    dot: "bg-emerald-500",
    chart: "#10b981",
  },
  cancelled: {
    pill: "bg-zinc-500/10 text-zinc-600 dark:text-zinc-400",
    dot: "bg-zinc-400",
    chart: "#a1a1aa",
  },
}

export const PRIORITY_STYLE: Record<ProjectPriority, { text: string; chart: string }> = {
  high: { text: "text-rose-600 dark:text-rose-400", chart: "#f43f5e" },
  medium: { text: "text-amber-600 dark:text-amber-400", chart: "#f59e0b" },
  low: { text: "text-emerald-600 dark:text-emerald-400", chart: "#10b981" },
}

export const PAGE_SIZE = 10
