import { useSyncExternalStore } from 'react'

import type { SceneQuality } from '../scenes/types'

const validQualities = new Set<SceneQuality>(['low', 'medium', 'high'])

function getSceneQuality(): SceneQuality {
  const override = new URLSearchParams(window.location.search).get('quality') as SceneQuality | null
  if (override && validQualities.has(override)) return override
  if (window.matchMedia('(max-width: 760px)').matches) return 'low'
  return 'medium'
}

function subscribe(callback: () => void) {
  window.addEventListener('resize', callback)
  window.addEventListener('popstate', callback)

  return () => {
    window.removeEventListener('resize', callback)
    window.removeEventListener('popstate', callback)
  }
}

export function useSceneQuality() {
  return useSyncExternalStore(subscribe, getSceneQuality, () => 'medium' as const)
}
