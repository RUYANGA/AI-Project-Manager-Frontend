"use client"

import {
  ChevronLeftIcon,
  ChevronRightIcon,
  EyeIcon,
  FolderKanbanIcon,
  MoreHorizontalIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  SearchXIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"

import { DeleteProjectDialog } from "@/components/projects/delete-project-dialog"
import { ProjectFormDialog } from "@/components/projects/project-form-dialog"
import { PageHeader } from "@/components/shared/page-header"
import { PriorityLabel, ProgressBar, StatusBadge } from "@/components/shared/badges"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useMe } from "@/hooks/use-auth"
import { useOwnerLabel } from "@/hooks/use-owner-label"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { useProjects } from "@/hooks/use-projects"
import { errorMessage } from "@/lib/api/errors"
import type { Project, ProjectStatus } from "@/lib/api/types"
import { PAGE_SIZE, STATUS_OPTIONS } from "@/lib/constants"
import { deadlineHint, formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"

const STATUS_FILTER: Record<string, string> = { all: "All statuses", ...Object.fromEntries(STATUS_OPTIONS.map((o) => [o.value, o.label])) }

/** Cell classes per column, kept in step with the header so skeleton rows hide the same columns. */
const COLUMN_CLASSES = [
  "pl-5",
  "hidden md:table-cell",
  undefined,
  "hidden lg:table-cell",
  "hidden md:table-cell",
  "hidden sm:table-cell",
  "pr-5",
]

export function ProjectsView() {
  const ownerLabel = useOwnerLabel()
  const router = useRouter()
  const { data: me } = useMe()
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState<ProjectStatus | "all">("all")
  const [page, setPage] = useState(0)
  const [editing, setEditing] = useState<Project | null>(null)
  const [creating, setCreating] = useState(false)
  const [deleting, setDeleting] = useState<Project | null>(null)
  const q = useDebouncedValue(search)

  const { data, isPending, isFetching, error, refetch } = useProjects({ q, status, offset: page * PAGE_SIZE, limit: PAGE_SIZE })
  const searching = Boolean(q.trim())
  const items = searching && status !== "all" ? (data?.items ?? []).filter((p) => p.status === status) : (data?.items ?? [])
  const total = searching ? items.length : (data?.total ?? 0)
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const filtered = searching || status !== "all"
  const isAdmin = me?.role === "admin"

  const clearFilters = () => {
    setSearch("")
    setStatus("all")
    setPage(0)
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 p-4 md:p-6 lg:p-8">
      <PageHeader
        title="Projects"
        description="Everything your team is working on, in one place."
        actions={
          <Button onClick={() => setCreating(true)}>
            <PlusIcon /> New project
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-sm">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(0)
            }}
            placeholder="Search by name, owner or description…"
            className="pl-8"
            aria-label="Search projects"
          />
          {search && (
            <button type="button" onClick={() => setSearch("")} className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground" aria-label="Clear search">
              <XIcon className="size-3.5" />
            </button>
          )}
        </div>
        <Select
          items={STATUS_FILTER}
          value={status}
          onValueChange={(v) => {
            setStatus((v ?? "all") as ProjectStatus | "all")
            setPage(0)
          }}
        >
          <SelectTrigger className="w-full sm:w-44" aria-label="Filter by status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(STATUS_FILTER).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {filtered && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            Clear filters
          </Button>
        )}
      </div>

      <Card className="py-0">
        {error ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <p className="text-sm text-muted-foreground">{errorMessage(error)}</p>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Try again
            </Button>
          </div>
        ) : !isPending && items.length === 0 ? (
          <Empty className="py-16">
            <EmptyHeader>
              <EmptyMedia variant="icon">{filtered ? <SearchXIcon /> : <FolderKanbanIcon />}</EmptyMedia>
              <EmptyTitle>{filtered ? "No matching projects" : "No projects yet"}</EmptyTitle>
              <EmptyDescription>
                {filtered ? "Try a different search or clear the filters." : "Create your first project to start tracking progress."}
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              {filtered ? (
                <Button variant="outline" onClick={clearFilters}>Clear filters</Button>
              ) : (
                <Button onClick={() => setCreating(true)}>
                  <PlusIcon /> New project
                </Button>
              )}
            </EmptyContent>
          </Empty>
        ) : (
          <div className={cn("transition-opacity", isFetching && !isPending && "opacity-60")}>
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-5">Project</TableHead>
                  <TableHead className="hidden md:table-cell">Owner</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden lg:table-cell">Priority</TableHead>
                  <TableHead className="hidden w-44 md:table-cell">Progress</TableHead>
                  <TableHead className="hidden sm:table-cell">Deadline</TableHead>
                  <TableHead className="w-12 pr-5"><span className="sr-only">Actions</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isPending
                  ? Array.from({ length: 6 }, (_, i) => (
                      <TableRow key={i}>
                        {COLUMN_CLASSES.map((cls, j) => (
                          <TableCell key={j} className={cls}>
                            <Skeleton className="h-4 w-full max-w-32" />
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  : items.map((p) => {
                      const hint = deadlineHint(p.deadline)
                      const done = p.status === "completed" || p.status === "cancelled"
                      return (
                        <TableRow key={p.id} className="cursor-pointer" onClick={() => router.push(`/projects/${p.id}`)}>
                          <TableCell className="max-w-44 pl-5 sm:max-w-72">
                            <p className="truncate font-medium">{p.name}</p>
                            {p.description && <p className="hidden truncate text-xs text-muted-foreground sm:block">{p.description}</p>}
                            <p className="truncate text-xs text-muted-foreground md:hidden">{ownerLabel(p.owner)}</p>
                          </TableCell>
                          <TableCell className="hidden text-muted-foreground md:table-cell">{ownerLabel(p.owner)}</TableCell>
                          <TableCell><StatusBadge status={p.status} /></TableCell>
                          <TableCell className="hidden lg:table-cell"><PriorityLabel priority={p.priority} /></TableCell>
                          <TableCell className="hidden md:table-cell"><ProgressBar value={p.progress} /></TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <p className="text-sm">{formatDate(p.deadline)}</p>
                            {p.deadline && !done && (
                              <p className={cn("text-xs", hint.tone === "danger" ? "text-rose-600 dark:text-rose-400" : hint.tone === "warning" ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground")}>
                                {hint.label}
                              </p>
                            )}
                          </TableCell>
                          <TableCell className="pr-5" onClick={(e) => e.stopPropagation()}>
                            <DropdownMenu>
                              <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${p.name}`} />}>
                                <MoreHorizontalIcon />
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-40">
                                <DropdownMenuItem render={<Link href={`/projects/${p.id}`} />}>
                                  <EyeIcon /> View
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setEditing(p)}>
                                  <PencilIcon /> Edit
                                </DropdownMenuItem>
                                {isAdmin && (
                                  <>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem variant="destructive" onClick={() => setDeleting(p)}>
                                      <Trash2Icon /> Delete
                                    </DropdownMenuItem>
                                  </>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      )
                    })}
              </TableBody>
            </Table>
            {!isPending && (
              <div className="flex items-center justify-between gap-3 border-t px-5 py-3 text-sm text-muted-foreground">
                <span>
                  {searching ? (
                    <>{total} result{total === 1 ? "" : "s"}</>
                  ) : (
                    <>
                      Showing <span className="font-medium text-foreground">{page * PAGE_SIZE + 1}</span>–
                      <span className="font-medium text-foreground">{Math.min(total, (page + 1) * PAGE_SIZE)}</span> of{" "}
                      <span className="font-medium text-foreground">{total}</span>
                    </>
                  )}
                </span>
                {!searching && pages > 1 && (
                  <div className="flex items-center gap-1">
                    <Button variant="outline" size="icon-sm" disabled={page === 0} onClick={() => setPage((p) => p - 1)} aria-label="Previous page">
                      <ChevronLeftIcon />
                    </Button>
                    <span className="px-2 tabular-nums">
                      {page + 1} / {pages}
                    </span>
                    <Button variant="outline" size="icon-sm" disabled={page + 1 >= pages} onClick={() => setPage((p) => p + 1)} aria-label="Next page">
                      <ChevronRightIcon />
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </Card>

      <ProjectFormDialog open={creating} onOpenChange={setCreating} />
      <ProjectFormDialog open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)} project={editing} />
      <DeleteProjectDialog project={deleting} onOpenChange={(o) => !o && setDeleting(null)} />
    </div>
  )
}
