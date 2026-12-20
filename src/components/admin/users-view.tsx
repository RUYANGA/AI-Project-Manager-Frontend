"use client"

import {
  BanIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CircleCheckIcon,
  LockOpenIcon,
  LogOutIcon,
  MoreHorizontalIcon,
  PencilIcon,
  SearchIcon,
  ShieldAlertIcon,
  ShieldIcon,
  Trash2Icon,
  UserPlusIcon,
  UsersIcon,
} from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { toast } from "sonner"

import { UserFormDialog } from "@/components/admin/user-form-dialog"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { PageHeader } from "@/components/shared/page-header"
import { UserAvatar } from "@/components/shared/user-avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useAdminUsers, useDeleteUser, useRevokeSessions, useUnlockUser, useUpdateUser } from "@/hooks/use-admin-users"
import { useMe } from "@/hooks/use-auth"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { errorMessage } from "@/lib/api/errors"
import type { AdminUser, UserRole } from "@/lib/api/types"
import { PAGE_SIZE } from "@/lib/constants"
import { formatDate, fromNow } from "@/lib/format"

const ROLE_FILTER = { all: "All roles", admin: "Administrators", user: "Members" }
const ACTIVE_FILTER = { all: "Any status", active: "Active", inactive: "Inactive" }

type Pending = { kind: "delete" | "revoke" | "deactivate"; user: AdminUser } | null

const isLocked = (u: AdminUser) => Boolean(u.locked_until && new Date(u.locked_until) > new Date())

export function UsersView() {
  const { data: me, isPending: meLoading } = useMe()
  const [search, setSearch] = useState("")
  const [role, setRole] = useState<UserRole | "all">("all")
  const [active, setActive] = useState<"all" | "active" | "inactive">("all")
  const [page, setPage] = useState(0)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<AdminUser | null>(null)
  const [pending, setPending] = useState<Pending>(null)
  const q = useDebouncedValue(search)
  const isAdmin = me?.role === "admin"

  const { data, isPending, error, refetch } = useAdminUsers({ q, role, active, offset: page * PAGE_SIZE, limit: PAGE_SIZE })
  const update = useUpdateUser()
  const remove = useDeleteUser()
  const unlock = useUnlockUser()
  const revoke = useRevokeSessions()

  if (!meLoading && !isAdmin) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 p-10 text-center">
        <ShieldAlertIcon className="size-8 text-muted-foreground" />
        <h1 className="text-xl font-semibold">Administrators only</h1>
        <p className="text-sm text-muted-foreground">You need administrator access to manage users.</p>
        <Button variant="outline" render={<Link href="/dashboard" />}>Back to dashboard</Button>
      </div>
    )
  }

  const total = data?.total ?? 0
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const notify = (message: string) => ({ onSuccess: () => toast.success(message), onError: (e: Error) => toast.error(errorMessage(e)) })

  const confirm = () => {
    if (!pending) return
    const { kind, user } = pending
    const done = { onSettled: () => setPending(null) }
    if (kind === "delete") remove.mutate(user.id, { ...notify(`${user.full_name} was deleted.`), ...done })
    if (kind === "revoke") revoke.mutate(user.id, { ...notify(`${user.full_name} was signed out everywhere.`), ...done })
    if (kind === "deactivate") update.mutate({ id: user.id, is_active: false }, { ...notify(`${user.full_name} was deactivated.`), ...done })
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 p-4 md:p-6 lg:p-8">
      <PageHeader
        title="Users"
        description="Manage who can access the workspace and what they can do."
        actions={
          <Button
            onClick={() => {
              setEditing(null)
              setFormOpen(true)
            }}
          >
            <UserPlusIcon /> Add user
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1 sm:max-w-sm">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => { setSearch(e.target.value); setPage(0) }} placeholder="Search by name or email…" className="pl-8" aria-label="Search users" />
        </div>
        <Select items={ROLE_FILTER} value={role} onValueChange={(v) => { setRole((v ?? "all") as UserRole | "all"); setPage(0) }}>
          <SelectTrigger className="w-full sm:w-40" aria-label="Filter by role"><SelectValue /></SelectTrigger>
          <SelectContent>
            {Object.entries(ROLE_FILTER).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select items={ACTIVE_FILTER} value={active} onValueChange={(v) => { setActive((v ?? "all") as typeof active); setPage(0) }}>
          <SelectTrigger className="w-full sm:w-36" aria-label="Filter by status"><SelectValue /></SelectTrigger>
          <SelectContent>
            {Object.entries(ACTIVE_FILTER).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <Card className="py-0">
        {error ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <p className="text-sm text-muted-foreground">{errorMessage(error)}</p>
            <Button variant="outline" size="sm" onClick={() => refetch()}>Try again</Button>
          </div>
        ) : !isPending && data?.items.length === 0 ? (
          <Empty className="py-16">
            <EmptyHeader>
              <EmptyMedia variant="icon"><UsersIcon /></EmptyMedia>
              <EmptyTitle>No users found</EmptyTitle>
              <EmptyDescription>Try a different search or filter.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-5">User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last sign-in</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead className="w-12 pr-5"><span className="sr-only">Actions</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isPending
                  ? Array.from({ length: 5 }, (_, i) => (
                      <TableRow key={i}>
                        <TableCell className="pl-5"><div className="flex items-center gap-3"><Skeleton className="size-8 rounded-full" /><Skeleton className="h-4 w-40" /></div></TableCell>
                        {Array.from({ length: 5 }, (_, j) => <TableCell key={j}><Skeleton className="h-4 w-20" /></TableCell>)}
                      </TableRow>
                    ))
                  : data?.items.map((u) => {
                      const self = u.id === me?.id
                      const locked = isLocked(u)
                      return (
                        <TableRow key={u.id}>
                          <TableCell className="pl-5">
                            <div className="flex items-center gap-3">
                              <UserAvatar name={u.full_name} />
                              <div className="min-w-0">
                                <p className="truncate font-medium">
                                  {u.full_name} {self && <span className="text-xs font-normal text-muted-foreground">(you)</span>}
                                </p>
                                <p className="truncate text-xs text-muted-foreground">{u.email}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            {u.role === "admin" ? (
                              <Badge variant="secondary"><ShieldIcon /> Admin</Badge>
                            ) : (
                              <span className="text-sm text-muted-foreground">Member</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {u.is_active ? (
                                <Badge variant="outline" className="border-emerald-500/30 text-emerald-700 dark:text-emerald-400">Active</Badge>
                              ) : (
                                <Badge variant="outline" className="text-muted-foreground">Inactive</Badge>
                              )}
                              {!u.is_verified && <Badge variant="outline" className="border-amber-500/30 text-amber-700 dark:text-amber-400">Unverified</Badge>}
                              {locked && <Badge variant="destructive">Locked</Badge>}
                            </div>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">{fromNow(u.last_login_at)}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">{formatDate(u.created_at)}</TableCell>
                          <TableCell className="pr-5">
                            <DropdownMenu>
                              <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${u.full_name}`} />}>
                                <MoreHorizontalIcon />
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-52">
                                <DropdownMenuItem onClick={() => { setEditing(u); setFormOpen(true) }}>
                                  <PencilIcon /> Edit details
                                </DropdownMenuItem>
                                {locked && (
                                  <DropdownMenuItem onClick={() => unlock.mutate(u.id, notify(`${u.full_name} can sign in again.`))}>
                                    <LockOpenIcon /> Unlock account
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuItem onClick={() => setPending({ kind: "revoke", user: u })}>
                                  <LogOutIcon /> Sign out everywhere
                                </DropdownMenuItem>
                                {!self && (
                                  <>
                                    {u.is_active ? (
                                      <DropdownMenuItem onClick={() => setPending({ kind: "deactivate", user: u })}>
                                        <BanIcon /> Deactivate
                                      </DropdownMenuItem>
                                    ) : (
                                      <DropdownMenuItem onClick={() => update.mutate({ id: u.id, is_active: true }, notify(`${u.full_name} was reactivated.`))}>
                                        <CircleCheckIcon /> Reactivate
                                      </DropdownMenuItem>
                                    )}
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem variant="destructive" onClick={() => setPending({ kind: "delete", user: u })}>
                                      <Trash2Icon /> Delete user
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
              <div className="flex items-center justify-between border-t px-5 py-3 text-sm text-muted-foreground">
                <span>{total} user{total === 1 ? "" : "s"}</span>
                {pages > 1 && (
                  <div className="flex items-center gap-1">
                    <Button variant="outline" size="icon-sm" disabled={page === 0} onClick={() => setPage((p) => p - 1)} aria-label="Previous page"><ChevronLeftIcon /></Button>
                    <span className="px-2 tabular-nums">{page + 1} / {pages}</span>
                    <Button variant="outline" size="icon-sm" disabled={page + 1 >= pages} onClick={() => setPage((p) => p + 1)} aria-label="Next page"><ChevronRightIcon /></Button>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </Card>

      <UserFormDialog open={formOpen} onOpenChange={setFormOpen} user={editing} />
      <ConfirmDialog
        open={Boolean(pending)}
        onOpenChange={(o) => !o && setPending(null)}
        title={pending?.kind === "delete" ? "Delete this user?" : pending?.kind === "revoke" ? "Sign out everywhere?" : "Deactivate this user?"}
        description={
          pending?.kind === "delete"
            ? `${pending.user.full_name}'s account will be permanently deleted. This cannot be undone.`
            : pending?.kind === "revoke"
              ? `${pending.user.full_name} will be signed out on every device and must sign in again.`
              : `${pending?.user.full_name} won't be able to sign in until reactivated.`
        }
        confirmLabel={pending?.kind === "delete" ? "Delete user" : pending?.kind === "revoke" ? "Sign out" : "Deactivate"}
        destructive={pending?.kind !== "revoke"}
        pending={remove.isPending || revoke.isPending || update.isPending}
        onConfirm={confirm}
      />
    </div>
  )
}
