"use client"

import {
  ArrowLeftIcon,
  CalendarIcon,
  ClockIcon,
  FlagIcon,
  PencilIcon,
  SparklesIcon,
  Trash2Icon,
  UserIcon,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState, type ReactNode } from "react"
import { toast } from "sonner"

import { DeleteProjectDialog } from "@/components/projects/delete-project-dialog"
import { ProjectFormDialog } from "@/components/projects/project-form-dialog"
import { PriorityLabel, ProgressBar, StatusBadge } from "@/components/shared/badges"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { useMe } from "@/hooks/use-auth"
import { useOwnerLabel } from "@/hooks/use-owner-label"
import { useProject, useUpdateProject } from "@/hooks/use-projects"
import { ApiError, errorMessage } from "@/lib/api/errors"
import type { ProjectStatus } from "@/lib/api/types"
import { STATUS_LABEL, STATUS_OPTIONS } from "@/lib/constants"
import { deadlineHint, formatDate, formatDateTime, fromNow } from "@/lib/format"
import { cn } from "@/lib/utils"

export function ProjectDetail({ id }: { id: number }) {
  const ownerLabel = useOwnerLabel()
  const router = useRouter()
  const { data: me } = useMe()
  const { data: project, isPending, error } = useProject(id)
  const update = useUpdateProject()
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)

  if (error) {
    const missing = error instanceof ApiError && error.status === 404
    return (
      <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 p-10 text-center">
        <h1 className="text-xl font-semibold">{missing ? "Project not found" : "Couldn't load this project"}</h1>
        <p className="text-sm text-muted-foreground">{missing ? "It may have been deleted or the link is wrong." : errorMessage(error)}</p>
        <Button variant="outline" render={<Link href="/projects" />}>
          <ArrowLeftIcon /> Back to projects
        </Button>
      </div>
    )
  }

  if (isPending || !project) {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-6 p-4 md:p-6 lg:p-8">
        <Skeleton className="h-8 w-72" />
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-64 rounded-xl lg:col-span-2" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </div>
    )
  }

  const hint = deadlineHint(project.deadline)
  const done = project.status === "completed" || project.status === "cancelled"

  const changeStatus = (status: ProjectStatus) =>
    update.mutate(
      { id: project.id, status, ...(status === "completed" ? { progress: 100 } : {}) },
      {
        onSuccess: () => toast.success(`Status changed to ${STATUS_LABEL[status]}.`),
        onError: (e) => toast.error(errorMessage(e)),
      }
    )

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-4 md:p-6 lg:p-8">
      <Link href="/projects" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeftIcon className="size-4" /> All projects
      </Link>

      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={project.status} />
            <PriorityLabel priority={project.priority} />
            {project.is_overdue && (
              <span className="rounded-full bg-rose-500/10 px-2 py-0.5 text-xs font-medium text-rose-600 dark:text-rose-400">Overdue</span>
            )}
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">{project.name}</h1>
          <p className="text-sm text-muted-foreground">Updated {fromNow(project.updated_at)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" render={<Link href={`/assistant?q=${encodeURIComponent(`Give me a status update on the project "${project.name}".`)}`} />}>
            <SparklesIcon className="text-primary" /> Ask AI
          </Button>
          <Button variant="outline" onClick={() => setEditing(true)}>
            <PencilIcon /> Edit
          </Button>
          {me?.role === "admin" && (
            <Button variant="destructive" onClick={() => setDeleting(true)}>
              <Trash2Icon /> Delete
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Progress</CardTitle>
              <CardDescription>{project.progress >= 100 ? "This project is complete." : `${100 - project.progress}% remaining`}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-end gap-3">
                <span className="text-4xl font-semibold tabular-nums">{project.progress}%</span>
              </div>
              <ProgressBar value={project.progress} showLabel={false} className="[&>div]:h-2.5" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              {project.description ? (
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{project.description}</p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No description yet.{" "}
                  <button type="button" className="font-medium text-primary hover:underline" onClick={() => setEditing(true)}>
                    Add one
                  </button>
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-muted-foreground">Status</p>
              <Select items={STATUS_LABEL} value={project.status} onValueChange={(v) => v && v !== project.status && changeStatus(v as ProjectStatus)} disabled={update.isPending}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <dl className="space-y-3 text-sm">
              <Detail icon={<UserIcon />} label="Owner" value={ownerLabel(project.owner)} />
              <Detail
                icon={<CalendarIcon />}
                label="Deadline"
                value={
                  <span>
                    {formatDate(project.deadline)}
                    {project.deadline && !done && (
                      <span className={cn("block text-xs", hint.tone === "danger" ? "text-rose-600 dark:text-rose-400" : hint.tone === "warning" ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground")}>
                        {hint.label}
                      </span>
                    )}
                  </span>
                }
              />
              <Detail icon={<FlagIcon />} label="Priority" value={<PriorityLabel priority={project.priority} />} />
              <Detail icon={<ClockIcon />} label="Created" value={formatDateTime(project.created_at)} />
            </dl>
          </CardContent>
        </Card>
      </div>

      <ProjectFormDialog open={editing} onOpenChange={setEditing} project={project} />
      <DeleteProjectDialog project={deleting ? project : null} onOpenChange={setDeleting} onDeleted={() => router.replace("/projects")} />
    </div>
  )
}

function Detail({ icon, label, value }: { icon: ReactNode; label: string; value: ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 text-muted-foreground [&_svg]:size-4">{icon}</span>
      <dt className="w-20 shrink-0 text-muted-foreground">{label}</dt>
      <dd className="min-w-0 flex-1 font-medium">{value}</dd>
    </div>
  )
}
