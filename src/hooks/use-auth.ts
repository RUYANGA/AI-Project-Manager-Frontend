"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { api } from "@/lib/api/client"
import { ApiError } from "@/lib/api/errors"
import type { MessageResponse, ResetTokenResponse, User } from "@/lib/api/types"

export const meKey = ["me"] as const

/** The signed-in user, or null for guests. */
export function useMe() {
  return useQuery({
    queryKey: meKey,
    queryFn: async () => {
      try {
        return await api<User>("auth/me")
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) return null
        throw error
      }
    },
    staleTime: 5 * 60_000,
    retry: false,
  })
}

export function useLogin() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: { email: string; password: string }) => api<{ ok: true }>("auth/login", { method: "POST", body }),
    onSuccess: () => qc.invalidateQueries({ queryKey: meKey }),
  })
}

export function useLogout() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => api<MessageResponse>("auth/logout", { method: "POST" }),
    onSettled: () => {
      qc.setQueryData(meKey, null)
      qc.removeQueries({ predicate: (q) => q.queryKey[0] !== "me" })
    },
  })
}

export function useRegister() {
  return useMutation({
    mutationFn: (body: { full_name: string; email: string; password: string }) =>
      api<User>("auth/register", { method: "POST", body }),
  })
}

export function useVerifyEmail() {
  return useMutation({
    mutationFn: (body: { email: string; code: string }) => api<User>("auth/verify-email", { method: "POST", body }),
  })
}

export function useResendCode() {
  return useMutation({
    mutationFn: (body: { email: string; purpose: "verify_email" | "reset_password" }) =>
      api<MessageResponse>("auth/resend-otp", { method: "POST", body }),
  })
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (body: { email: string }) => api<MessageResponse>("auth/forgot-password", { method: "POST", body }),
  })
}

export function useVerifyResetCode() {
  return useMutation({
    mutationFn: (body: { email: string; code: string }) =>
      api<ResetTokenResponse>("auth/verify-otp", { method: "POST", body }),
  })
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (body: { reset_token: string; new_password: string; confirm_password: string }) =>
      api<MessageResponse>("auth/reset-password", { method: "POST", body }),
  })
}

export function useUpdateProfile() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: { full_name: string }) => api<User>("auth/me", { method: "PATCH", body }),
    onSuccess: (user) => qc.setQueryData(meKey, user),
  })
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (body: { current_password: string; new_password: string; confirm_password: string }) =>
      api<{ ok: true }>("auth/change-password", { method: "POST", body }),
  })
}
