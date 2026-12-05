import { useEffect, useState } from 'react'

// Footer visitor counter: each browser is counted once per day with the Abacus counting API
// (same convention as PG-Darksan/matching and PG-Darksan/Trivia).
const VISITOR_API = 'https://abacus.jasoncameron.dev'
const VISITOR_COUNTER = 'sns-signup-hub-hisator-notebook/visitors'
const VISITOR_COUNT_OFFSET = 0
const VISITOR_DAY_KEY = 'sns-signup-hub.visitor-day.v1'
const REQUEST_TIMEOUT_MS = 8000

function getLocalDayKey(): string {
  const now = new Date()
  return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`
}

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function safeSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // ignore storage errors
  }
}

export function useVisitorCount(): number | null {
  const [visitorCount, setVisitorCount] = useState<number | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.fetch !== 'function') return
    if (!/^https?:$/.test(window.location.protocol)) return

    let active = true
    const today = getLocalDayKey()
    const alreadyCounted = safeGet(VISITOR_DAY_KEY) === today
    const url = `${VISITOR_API}${alreadyCounted ? '/get/' : '/hit/'}${VISITOR_COUNTER}`

    const controller = typeof AbortController === 'function' ? new AbortController() : null
    const timer = controller
      ? window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
      : null

    window
      .fetch(url, {
        cache: 'no-store',
        credentials: 'omit',
        signal: controller ? controller.signal : undefined,
      })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { value?: unknown; count?: unknown } | null) => {
        if (!active || !data) return
        const raw = data.value !== undefined ? data.value : data.count
        const parsed = Number(raw)
        if (raw === undefined || raw === null || !Number.isFinite(parsed) || parsed < 0) return
        if (!alreadyCounted) safeSet(VISITOR_DAY_KEY, today)
        setVisitorCount(Math.floor(parsed) + VISITOR_COUNT_OFFSET)
      })
      .catch(() => {
        // Stay cleanly hidden if counter API cannot be reached
      })
      .finally(() => {
        if (timer !== null) window.clearTimeout(timer)
      })

    return () => {
      active = false
      if (timer !== null) window.clearTimeout(timer)
      controller?.abort()
    }
  }, [])

  return visitorCount
}
