import Link from "next/link"

import { APP_NAME } from "@/lib/constants"
import { cn } from "@/lib/utils"

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-sm shadow-indigo-500/30",
        className
      )}
      aria-hidden
    >
      {/* Rising bars for project progress, with a sparkle for the assistant. */}
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-[18px]">
        <rect x="3" y="14" width="4.5" height="7" rx="1.5" opacity="0.7" />
        <rect x="9.75" y="9.5" width="4.5" height="11.5" rx="1.5" opacity="0.85" />
        <rect x="16.5" y="14.5" width="4.5" height="6.5" rx="1.5" />
        <path d="M18.75 3c.35 1.85 1.4 2.9 3.25 3.25-1.85.35-2.9 1.4-3.25 3.25-.35-1.85-1.4-2.9-3.25-3.25C17.35 5.9 18.4 4.85 18.75 3Z" />
      </svg>
    </span>
  )
}

export function Logo({ href = "/", className, compact = false }: { href?: string; className?: string; compact?: boolean }) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2.5 font-semibold tracking-tight", className)}>
      <LogoMark />
      {!compact && <span className="text-[15px]">{APP_NAME}</span>}
    </Link>
  )
}
