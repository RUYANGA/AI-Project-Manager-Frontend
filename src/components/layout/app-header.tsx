"use client"

import { SparklesIcon } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Suspense } from "react"

import { ThemeToggle } from "@/components/shared/theme-toggle"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"

const TITLES: Record<string, string> = {
  dashboard: "Dashboard",
  projects: "Projects",
  assistant: "AI Assistant",
  settings: "Account settings",
  admin: "Administration",
  users: "Users",
}

function useCrumbs() {
  const pathname = usePathname()
  const parts = pathname.split("/").filter(Boolean)
  return parts.map((part, i) => ({
    href: `/${parts.slice(0, i + 1).join("/")}`,
    label: TITLES[part] ?? (/^\d+$/.test(part) ? `#${part}` : part),
    last: i === parts.length - 1,
  }))
}

export function AppHeader() {
  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 rounded-t-xl border-b bg-background/80 px-4 backdrop-blur supports-backdrop-filter:bg-background/60">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-1 h-4 data-vertical:self-center" />
      <Suspense fallback={<div className="flex-1" />}>
        <HeaderNav />
      </Suspense>
      <ThemeToggle />
    </header>
  )
}

function HeaderNav() {
  const crumbs = useCrumbs()
  const onAssistant = crumbs[0]?.href === "/assistant"
  return (
    <>
      <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
        <ol className="flex items-center gap-1.5 text-sm">
          {crumbs.map((crumb) => (
            <li key={crumb.href} className="flex min-w-0 items-center gap-1.5">
              {crumb.last ? (
                <span className="truncate font-medium" aria-current="page">
                  {crumb.label}
                </span>
              ) : (
                <>
                  {crumb.href === "/admin" ? (
                    <span className="text-muted-foreground">{crumb.label}</span>
                  ) : (
                    <Link href={crumb.href} className="text-muted-foreground transition-colors hover:text-foreground">
                      {crumb.label}
                    </Link>
                  )}
                  <span className="text-muted-foreground/50">/</span>
                </>
              )}
            </li>
          ))}
        </ol>
      </nav>
      {!onAssistant && (
        <Button variant="outline" size="sm" className="hidden sm:inline-flex" render={<Link href="/assistant" />}>
          <SparklesIcon className="text-primary" /> Ask AI
        </Button>
      )}
    </>
  )
}
