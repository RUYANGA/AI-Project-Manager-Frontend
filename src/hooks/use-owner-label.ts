"use client"

import { useCallback } from "react"

import { useMe } from "@/hooks/use-auth"

/** Projects are owned by an account's email; show "You" for the signed-in user's own. */
export function useOwnerLabel() {
  const { data: me } = useMe()
  const email = me?.email.toLowerCase()
  return useCallback((owner: string) => (email && owner.toLowerCase() === email ? "You" : owner), [email])
}
