import { CircleAlertIcon, CircleCheckIcon } from "lucide-react"
import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

/** Inline banner for form-level errors and confirmations. */
export function FormAlert({ tone = "error", children, className }: { tone?: "error" | "success"; children: ReactNode; className?: string }) {
  const Icon = tone === "error" ? CircleAlertIcon : CircleCheckIcon
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-lg border px-3 py-2.5 text-sm",
        tone === "error"
          ? "border-destructive/30 bg-destructive/5 text-destructive"
          : "border-emerald-500/30 bg-emerald-500/5 text-emerald-700 dark:text-emerald-300",
        className
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}
