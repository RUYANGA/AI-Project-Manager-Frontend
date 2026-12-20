"use client"

import { useSyncExternalStore } from "react"

const subscribe = (onChange: () => void) => {
  const id = setInterval(onChange, 60_000)
  return () => clearInterval(id)
}
let cached: { minute: number; date: Date } | null = null
const getSnapshot = () => {
  const minute = Math.floor(Date.now() / 60_000)
  if (!cached || cached.minute !== minute) cached = { minute, date: new Date() }
  return cached.date
}

/** The current time, updated each minute. Null during prerendering, so pages stay static. */
export function useNow(): Date | null {
  return useSyncExternalStore(subscribe, getSnapshot, () => null)
}
