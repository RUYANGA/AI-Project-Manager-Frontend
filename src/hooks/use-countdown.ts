"use client"

import { useCallback, useEffect, useState } from "react"

/** Seconds remaining on a resend cooldown. */
export function useCountdown(initial = 0) {
  const [seconds, setSeconds] = useState(initial)
  useEffect(() => {
    if (seconds <= 0) return
    const id = setTimeout(() => setSeconds((s) => s - 1), 1000)
    return () => clearTimeout(id)
  }, [seconds])
  const start = useCallback((value: number) => setSeconds(value), [])
  return { seconds, start, active: seconds > 0 }
}
