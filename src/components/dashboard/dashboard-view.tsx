"use client"

import { format } from "date-fns"
import {
  AlarmClockIcon,
  ArrowRightIcon,
  CalendarClockIcon,
  CircleCheckIcon,
  FolderKanbanIcon,
  GaugeIcon,
  PlusIcon,
  SparklesIcon,
  TriangleAlertIcon,
} from "lucide-react"
import Link from "next/link"
import { useState } from "react"

import { PriorityChart, StatusChart } from "@/components/dashboard/charts"
import { StatCard } from "@/components/dashboard/stat-card"
import { ProjectFormDialog } from "@/components/projects/project-form-dialog"
import { ProgressBar, StatusBadge } from "@/components/shared/badges"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { useMe } from "@/hooks/use-auth"
import { useOwnerLabel } from "@/hooks/use-owner-label"
import { useNow } from "@/hooks/use-now"
import { useProjectStatistics } from "@/hooks/use-projects"
import { errorMessage } from "@/lib/api/errors"
import { deadlineHint, formatDate, greeting } from "@/lib/format"

const SUGGESTIONS = [
  "Which projects are overdue, and who owns them?",
  "Summarize the progress of high-priority projects.",
  "What is due in the next two weeks?",
]

export function DashboardView() {
  const ownerLabel = useOwnerLabel()
  const { data: me } = useMe()
  const { data: stats, isPending, error, refetch } = useProjectStatistics()
  const [creating, setCreating] = useState(false)
  const firstName = me?.full_name.split(" ")[0]
  const now = useNow()

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 p-4 md:p-6 lg:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <p className="h-5 text-sm text-muted-foreground">{now && format(now, "EEEE, d MMMM")}</p>
          <h1 className="text-2xl font-semibold tracking-tight">
            {now ? greeting(now) : "Welcome"}
            {firstName ? `, ${firstName}` : ""}
          </h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" render={<Link href="/assistant" />}>
            <SparklesIcon className="text-primary" /> Ask the assistant
          </Button>
          <Button onClick={() => setCreating(true)}>
            <PlusIcon /> New project
          </Button>
        </div>
      </div>

      {error ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
            <TriangleAlertIcon className="size-6 text-destructive" />
            <p className="text-sm text-muted-foreground">{errorMessage(error)}</p>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : isPending || !stats ? (
        <DashboardSkeleton />
      ) : stats.total === 0 ? (
        <Card>
          <Empty className="py-16">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <FolderKanbanIcon />
              </EmptyMedia>
              <EmptyTitle>No projects yet</EmptyTitle>
              <EmptyDescription>
                Create your first project, or just tell the assistant about it: “Create a project called Website
                redesign, owned by Alice, due next month.”
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent className="flex-row justify-center">
              <Button onClick={() => setCreating(true)}>
                <PlusIcon /> Create project
              </Button>
              <Button variant="outline" render={<Link href="/assistant" />}>
                <SparklesIcon /> Use the assistant
              </Button>
            </EmptyContent>
          </Empty>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total projects" value={stats.total} icon={FolderKanbanIcon} hint={`${stats.by_status.in_progress ?? 0} in progress`} />
            <StatCard label="Average progress" value={`${Math.round(stats.average_progress)}%`} icon={GaugeIcon}>
              <ProgressBar value={stats.average_progress} showLabel={false} />
            </StatCard>
            <StatCard
              label="Completed"
              value={stats.by_status.completed ?? 0}
              icon={CircleCheckIcon}
              tone="success"
              hint={`${stats.total ? Math.round(((stats.by_status.completed ?? 0) / stats.total) * 100) : 0}% of all projects`}
            />
            <StatCard
              label="Overdue"
              value={stats.overdue_count}
              icon={AlarmClockIcon}
              tone={stats.overdue_count ? "danger" : "success"}
              hint={stats.overdue_count ? "Need attention now" : "Everything is on schedule"}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-5">
            <Card className="lg:col-span-3">
              <CardHeader>
                <CardTitle>Projects by status</CardTitle>
                <CardDescription>Where your work stands today</CardDescription>
              </CardHeader>
              <CardContent>
                <StatusChart stats={stats} />
              </CardContent>
            </Card>
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Priority mix</CardTitle>
                <CardDescription>How your portfolio is weighted</CardDescription>
              </CardHeader>
              <CardContent>
                <PriorityChart stats={stats} />
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlarmClockIcon className="size-4 text-rose-500" /> Overdue
                </CardTitle>
                <CardDescription>Past their deadline and not finished</CardDescription>
                <CardAction>
                  <Button variant="ghost" size="sm" render={<Link href="/projects" />}>
                    View all <ArrowRightIcon />
                  </Button>
                </CardAction>
              </CardHeader>
              <CardContent>
                {stats.overdue.length === 0 ? (
                  <p className="py-6 text-center text-sm text-muted-foreground">Nothing overdue. Nice work! 🎉</p>
                ) : (
                  <ul className="divide-y">
                    {stats.overdue.slice(0, 6).map((p) => (
                      <li key={p.id}>
                        <Link href={`/projects/${p.id}`} className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-muted/60">
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">{p.name}</p>
                            <p className="truncate text-xs text-muted-foreground">
                              {ownerLabel(p.owner)} · was due {formatDate(p.deadline)}
                            </p>
                          </div>
                          <span className="rounded-full bg-rose-500/10 px-2 py-0.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                            {p.days_overdue}d late
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CalendarClockIcon className="size-4 text-amber-500" /> Due in the next 14 days
                </CardTitle>
                <CardDescription>Coming up soon</CardDescription>
              </CardHeader>
              <CardContent>
                {stats.due_within_14_days.length === 0 ? (
                  <p className="py-6 text-center text-sm text-muted-foreground">No deadlines in the next two weeks.</p>
                ) : (
                  <ul className="divide-y">
                    {stats.due_within_14_days.slice(0, 6).map((p) => (
                      <li key={p.id}>
                        <Link href={`/projects/${p.id}`} className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-muted/60">
                          <div className="min-w-0 flex-1 space-y-1.5">
                            <div className="flex items-center gap-2">
                              <p className="truncate text-sm font-medium">{p.name}</p>
                              <StatusBadge status={p.status} />
                            </div>
                            <ProgressBar value={p.progress} className="max-w-56" />
                          </div>
                          <span className="text-xs whitespace-nowrap text-amber-600 dark:text-amber-400">{deadlineHint(p.deadline).label}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </div>

          <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-indigo-600 to-violet-700 text-white ring-0">
            <div className="bg-grid absolute inset-0 opacity-20" />
            <CardContent className="relative flex flex-col gap-5 py-2 md:flex-row md:items-center">
              <div className="flex-1 space-y-1.5">
                <p className="flex items-center gap-2 font-semibold">
                  <SparklesIcon className="size-4" /> Ask in plain language, in any language
                </p>
                <p className="text-sm text-indigo-100">The assistant reads your live project data and answers in seconds.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <Link
                    key={s}
                    href={`/assistant?q=${encodeURIComponent(s)}`}
                    className="rounded-full bg-white/10 px-3 py-1.5 text-xs ring-1 ring-white/20 transition-colors hover:bg-white/20"
                  >
                    {s}
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}

      <ProjectFormDialog open={creating} onOpenChange={setCreating} />
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-32 rounded-xl" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-5">
        <Skeleton className="h-80 rounded-xl lg:col-span-3" />
        <Skeleton className="h-80 rounded-xl lg:col-span-2" />
      </div>
    </div>
  )
}
