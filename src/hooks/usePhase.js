import { useCallback, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

/**
 * Phase state + animated page transitions.
 *
 * Uses the View Transitions API (document.startViewTransition) so the browser
 * snapshots the old and new screens and we animate them in CSS with 3D
 * transforms. `data-vt` on <html> selects which animation runs.
 * Falls back to an instant swap (plus the CSS entrance animation) when the API
 * is missing or the user prefers reduced motion.
 */
export function usePhase(initial = 0) {
  const [phase, setPhase] = useState(initial)
  const busy = useRef(false)

  const go = useCallback((next, { type = 'tunnel', x, y } = {}) => {
    if (busy.current) return
    const root = document.documentElement
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (!document.startViewTransition || reduce) {
      setPhase(next)
      return
    }

    busy.current = true
    root.dataset.vt = type
    root.style.setProperty('--vt-x', `${x ?? window.innerWidth / 2}px`)
    root.style.setProperty('--vt-y', `${y ?? window.innerHeight / 2}px`)

    const transition = document.startViewTransition(() => {
      flushSync(() => setPhase(next))
    })
    transition.finished.finally(() => {
      delete root.dataset.vt
      busy.current = false
    })
  }, [])

  return [phase, go]
}
