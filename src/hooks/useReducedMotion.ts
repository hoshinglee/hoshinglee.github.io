import { useSyncExternalStore } from 'react'

const reducedMotionQuery = '(prefers-reduced-motion: reduce)'

function subscribe(callback: () => void) {
  const mediaQuery = window.matchMedia(reducedMotionQuery)
  mediaQuery.addEventListener('change', callback)
  window.addEventListener('popstate', callback)

  return () => {
    mediaQuery.removeEventListener('change', callback)
    window.removeEventListener('popstate', callback)
  }
}

function getSnapshot() {
  const previewReducedMotion =
    new URLSearchParams(window.location.search).get('motion') === 'reduce'

  return previewReducedMotion || window.matchMedia(reducedMotionQuery).matches
}

export function useReducedMotion() {
  return useSyncExternalStore(subscribe, getSnapshot, () => true)
}
