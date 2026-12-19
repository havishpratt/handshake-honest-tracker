import { useEffect, useState } from 'react'
import { createDemo } from './data'
import type { AppState } from './types'

const KEY = 'tracker-prototype'

function load(): AppState {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (saved?.version === 1) return saved
  } catch { /* Unreadable or blocked storage: start fresh. */ }
  return createDemo()
}

/** State that survives a refresh, with one level of undo. */
export function useTracker() {
  const [state, setState] = useState(load)
  const [toast, setToast] = useState<{ text: string; undo?: AppState } | null>(null)

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* Storage blocked: keep working in memory. */ }
  }, [state])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 7000)
    return () => clearTimeout(timer)
  }, [toast])

  return {
    state,
    toast,
    say: (text: string) => setToast({ text }),
    change: (patch: Partial<AppState>, text: string) => {
      setToast({ text, undo: state })
      setState({ ...state, ...patch })
    },
    undo: () => { if (toast?.undo) setState(toast.undo); setToast(null) },
    reset: () => { setState(createDemo()); setToast({ text: 'Demo reset' }) },
  }
}
