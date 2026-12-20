"use client"

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { api } from "@/lib/api/client"
import type { AdminUser, AdminUserInput, MessageResponse, Paginated, UserRole } from "@/lib/api/types"

export interface UserFilters {
  q?: string
  role?: UserRole | "all"
  active?: "all" | "active" | "inactive"
  offset?: number
  limit?: number
}

export function useAdminUsers({ q, role, active, offset = 0, limit = 10 }: UserFilters) {
  return useQuery({
    queryKey: ["admin-users", { q, role, active, offset, limit }],
    queryFn: () =>
      api<Paginated<AdminUser>>("admin/users", {
        query: {
          q: q?.trim() || undefined,
          role: role === "all" ? undefined : role,
          is_active: active === "all" || !active ? undefined : active === "active",
          offset,
          limit,
        },
      }),
    placeholderData: keepPreviousData,
  })
}

function useInvalidateUsers() {
  const qc = useQueryClient()
  return () => qc.invalidateQueries({ queryKey: ["admin-users"] })
}

export function useCreateUser() {
  const invalidate = useInvalidateUsers()
  return useMutation({
    mutationFn: (body: AdminUserInput) => api<AdminUser>("admin/users", { method: "POST", body }),
    onSuccess: invalidate,
  })
}

export function useUpdateUser() {
  const invalidate = useInvalidateUsers()
  return useMutation({
    mutationFn: ({ id, ...body }: AdminUserInput & { id: number }) =>
      api<AdminUser>(`admin/users/${id}`, { method: "PATCH", body }),
    onSuccess: invalidate,
  })
}

export function useDeleteUser() {
  const invalidate = useInvalidateUsers()
  return useMutation({
    mutationFn: (id: number) => api<void>(`admin/users/${id}`, { method: "DELETE" }),
    onSuccess: invalidate,
  })
}

export function useUnlockUser() {
  const invalidate = useInvalidateUsers()
  return useMutation({
    mutationFn: (id: number) => api<AdminUser>(`admin/users/${id}/unlock`, { method: "POST" }),
    onSuccess: invalidate,
  })
}

export function useRevokeSessions() {
  return useMutation({
    mutationFn: (id: number) => api<MessageResponse>(`admin/users/${id}/revoke-sessions`, { method: "POST" }),
  })
}
