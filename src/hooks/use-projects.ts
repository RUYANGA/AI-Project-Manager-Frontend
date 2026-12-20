"use client"

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { api } from "@/lib/api/client"
import type { Paginated, Project, ProjectInput, ProjectStatistics, ProjectStatus } from "@/lib/api/types"

export interface ProjectFilters {
  q?: string
  status?: ProjectStatus | "all"
  offset?: number
  limit?: number
}

export function useProjects({ q, status, offset = 0, limit = 10 }: ProjectFilters) {
  const search = q?.trim()
  return useQuery({
    queryKey: ["projects", "list", { search, status, offset, limit }],
    queryFn: () =>
      search
        ? api<Paginated<Project>>("projects/search", { query: { q: search, limit: 50 } })
        : api<Paginated<Project>>("projects", {
            query: { status: status === "all" ? undefined : status, offset, limit },
          }),
    placeholderData: keepPreviousData,
  })
}

export function useProject(id: number) {
  return useQuery({
    queryKey: ["projects", "detail", id],
    queryFn: () => api<Project>(`projects/${id}`),
    enabled: Number.isFinite(id),
  })
}

export function useProjectStatistics() {
  return useQuery({
    queryKey: ["projects", "statistics"],
    queryFn: () => api<ProjectStatistics>("projects/statistics"),
  })
}

function useInvalidateProjects() {
  const qc = useQueryClient()
  return () => qc.invalidateQueries({ queryKey: ["projects"] })
}

export function useCreateProject() {
  const invalidate = useInvalidateProjects()
  return useMutation({
    mutationFn: (body: ProjectInput) => api<Project>("projects", { method: "POST", body }),
    onSuccess: invalidate,
  })
}

export function useUpdateProject() {
  const invalidate = useInvalidateProjects()
  return useMutation({
    mutationFn: ({ id, ...body }: Partial<ProjectInput> & { id: number }) =>
      api<Project>(`projects/${id}`, { method: "PATCH", body }),
    onSuccess: invalidate,
  })
}

export function useDeleteProject() {
  const invalidate = useInvalidateProjects()
  return useMutation({
    mutationFn: (id: number) => api<void>(`projects/${id}`, { method: "DELETE" }),
    onSuccess: invalidate,
  })
}
