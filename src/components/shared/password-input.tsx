"use client"

import { CheckIcon, EyeIcon, EyeOffIcon, XIcon } from "lucide-react"
import { forwardRef, useState, type ComponentProps } from "react"

import { Input } from "@/components/ui/input"
import { PASSWORD_RULES } from "@/lib/validation"
import { cn } from "@/lib/utils"

export const PasswordInput = forwardRef<HTMLInputElement, ComponentProps<typeof Input>>(function PasswordInput(
  { className, ...props },
  ref
) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="relative">
      <Input ref={ref} type={visible ? "text" : "password"} className={cn("pr-10", className)} {...props} />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-lg text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        aria-label={visible ? "Hide password" : "Show password"}
        tabIndex={-1}
      >
        {visible ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
      </button>
    </div>
  )
})

/** Live checklist of the password rules, plus a strength meter. */
export function PasswordChecklist({ value }: { value: string }) {
  const passed = PASSWORD_RULES.filter((r) => r.test(value)).length
  const tone = passed <= 1 ? "bg-rose-500" : passed < PASSWORD_RULES.length ? "bg-amber-500" : "bg-emerald-500"
  return (
    <div className="space-y-2" aria-live="polite">
      <div className="flex gap-1">
        {PASSWORD_RULES.map((rule, i) => (
          <span
            key={rule.label}
            className={cn("h-1 flex-1 rounded-full bg-muted transition-colors", value && i < passed && tone)}
          />
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
        {PASSWORD_RULES.map((rule) => {
          const ok = rule.test(value)
          return (
            <li key={rule.label} className={cn("flex items-center gap-1.5", ok ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground")}>
              {ok ? <CheckIcon className="size-3.5" /> : <XIcon className="size-3.5 opacity-60" />}
              {rule.label}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
