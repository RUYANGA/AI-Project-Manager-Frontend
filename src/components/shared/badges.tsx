import { ArrowDownIcon, ArrowRightIcon, ArrowUpIcon } from "lucide-react"

import type { ProjectPriority, ProjectStatus } from "@/lib/api/types"
import { PRIORITY_LABEL, PRIORITY_STYLE, STATUS_LABEL, STATUS_STYLE } from "@/lib/constants"
import { cn } from "@/lib/utils"

export function StatusBadge({ status, className }: { status: ProjectStatus; className?: string }) {
  const style = STATUS_STYLE[status]
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap", style.pill, className)}>
      <span className={cn("size-1.5 rounded-full", style.dot)} />
      {STATUS_LABEL[status]}
    </span>
  )
}

const PRIORITY_ICON = { high: ArrowUpIcon, medium: ArrowRightIcon, low: ArrowDownIcon }

export function PriorityLabel({ priority, className }: { priority: ProjectPriority; className?: string }) {
  const Icon = PRIORITY_ICON[priority]
  return (
    <span className={cn("inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap", PRIORITY_STYLE[priority].text, className)}>
      <Icon className="size-3.5" />
      {PRIORITY_LABEL[priority]}
    </span>
  )
}

export function ProgressBar({ value, className, showLabel = true }: { value: number; className?: string; showLabel?: boolean }) {
  const pct = Math.min(100, Math.max(0, Math.round(value)))
  const tone = pct >= 100 ? "bg-emerald-500" : pct >= 60 ? "bg-indigo-500" : pct >= 25 ? "bg-sky-500" : "bg-zinc-400"
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="h-1.5 w-full min-w-16 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className={cn("h-full rounded-full transition-all", tone)} style={{ width: `${pct}%` }} />
      </div>
      {showLabel && <span className="w-9 text-right text-xs tabular-nums text-muted-foreground">{pct}%</span>}
    </div>
  )
}
