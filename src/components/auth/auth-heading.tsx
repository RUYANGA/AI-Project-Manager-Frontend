import type { ReactNode } from "react"

export function AuthHeading({ icon, title, description }: { icon?: ReactNode; title: string; description: ReactNode }) {
  return (
    <div className="mb-8 space-y-2">
      {icon && (
        <div className="mb-5 flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/15">
          {icon}
        </div>
      )}
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  )
}
