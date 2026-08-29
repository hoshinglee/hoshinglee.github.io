import { useSyncExternalStore } from 'react'

import type { SceneQuality } from '../scenes/types'

const validQualities = new Set<SceneQuality>(['low', 'medium', 'high'])
const capabilityQueries = [
  '(max-width: 760px)',
  '(max-width: 1024px) and (pointer: coarse)',
  '(prefers-reduced-motion: reduce)',
] as const

interface NetworkInformationLike extends EventTarget {
  effectiveType?: string
  saveData?: boolean
}

interface NavigatorCapabilities extends Navigator {
  connection?: NetworkInformationLike
  deviceMemory?: number
}

export interface SceneCapabilitySnapshot {
  coarsePointer: boolean
  deviceMemory: number | null
  devicePixelRatio: number
  effectiveType: string | null
  hardwareConcurrency: number
  height: number
  reducedMotion: boolean
  saveData: boolean
  width: number
}

export function resolveSceneQuality(
  snapshot: SceneCapabilitySnapshot,
): SceneQuality {
  const constrainedNetwork =
    snapshot.saveData ||
    snapshot.effectiveType === 'slow-2g' ||
    snapshot.effectiveType === '2g'
  const constrainedDevice =
    snapshot.hardwareConcurrency <= 4 ||
    (snapshot.deviceMemory !== null && snapshot.deviceMemory <= 4)
  const compactViewport =
    snapshot.width <= 760 ||
    (snapshot.coarsePointer && snapshot.width <= 1024)

  if (
    snapshot.reducedMotion ||
    constrainedNetwork ||
    constrainedDevice ||
    compactViewport
  ) {
    return 'low'
  }

  const capableForHigh =
    snapshot.width >= 1440 &&
    snapshot.height >= 800 &&
    snapshot.devicePixelRatio <= 2.5 &&
    snapshot.hardwareConcurrency >= 8 &&
    (snapshot.deviceMemory === null || snapshot.deviceMemory >= 8)

  return capableForHigh ? 'high' : 'medium'
}

function readCapabilities(): SceneCapabilitySnapshot {
  const device = navigator as NavigatorCapabilities
  return {
    coarsePointer: window.matchMedia('(pointer: coarse)').matches,
    deviceMemory: device.deviceMemory ?? null,
    devicePixelRatio: window.devicePixelRatio || 1,
    effectiveType: device.connection?.effectiveType ?? null,
    hardwareConcurrency: navigator.hardwareConcurrency || 4,
    height: window.innerHeight,
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    saveData: device.connection?.saveData ?? false,
    width: window.innerWidth,
  }
}

export function getSceneQuality(): SceneQuality {
  const override = new URLSearchParams(window.location.search).get(
    'quality',
  ) as SceneQuality | null
  if (override && validQualities.has(override)) return override
  return resolveSceneQuality(readCapabilities())
}

function subscribe(callback: () => void) {
  const queries = capabilityQueries.map((query) => window.matchMedia(query))
  const connection = (navigator as NavigatorCapabilities).connection

  window.addEventListener('resize', callback)
  window.addEventListener('popstate', callback)
  queries.forEach((query) => query.addEventListener('change', callback))
  connection?.addEventListener('change', callback)

  return () => {
    window.removeEventListener('resize', callback)
    window.removeEventListener('popstate', callback)
    queries.forEach((query) => query.removeEventListener('change', callback))
    connection?.removeEventListener('change', callback)
  }
}

export function useSceneQuality() {
  return useSyncExternalStore(subscribe, getSceneQuality, () => 'low' as const)
}
