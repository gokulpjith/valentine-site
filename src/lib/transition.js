import { flushSync } from 'react-dom'

export const prefersReducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

export const supportsViewTransitions = () =>
  typeof document !== 'undefined' &&
  typeof document.startViewTransition === 'function' &&
  !prefersReducedMotion()

/**
 * Runs `update` (a state change) inside a View Transition.
 * kind: 'iris' | 'flip' | 'curtain' | 'zoom' — picks the CSS animation set.
 * Returns false when the API is unsupported so the caller can use its fallback.
 */
export function runTransition(update, { kind = 'iris', x, y } = {}) {
  if (!supportsViewTransitions()) return false
  const root = document.documentElement
  root.style.setProperty('--vt-x', `${x ?? window.innerWidth / 2}px`)
  root.style.setProperty('--vt-y', `${y ?? window.innerHeight / 2}px`)
  root.dataset.vt = kind
  const t = document.startViewTransition(() => {
    flushSync(update)
  })
  t.finished.finally(() => {
    delete root.dataset.vt
  })
  return true
}
