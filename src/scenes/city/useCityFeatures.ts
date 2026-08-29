import { useMemo, useSyncExternalStore } from 'react'

import {
  defaultCityFeatures,
  type CityFeatureConfig,
  type GuardianScanMode,
  type NarrativeMode,
} from './config'
import type { MicroEventMode } from './events/types'

function subscribe(callback: () => void) {
  window.addEventListener('popstate', callback)

  return () => window.removeEventListener('popstate', callback)
}

function getSearch() {
  return window.location.search
}

export function resolveCityFeatures(search: string): CityFeatureConfig {
  const params = new URLSearchParams(search)
  const requestedScan = params.get('scan')
  const scanMode: GuardianScanMode =
    requestedScan === 'off' || requestedScan === 'preview'
      ? requestedScan
      : defaultCityFeatures.scanMode
  const requestedNarrative = params.get('narrative')
  const narrativeMode: NarrativeMode =
    requestedNarrative === 'off' ||
    requestedNarrative === 'mess' ||
    requestedNarrative === 'structure' ||
    requestedNarrative === 'decision'
      ? requestedNarrative
      : defaultCityFeatures.narrativeMode
  const requestedEvent = params.get('event')
  const eventMode: MicroEventMode =
    params.get('events') === 'off' || requestedEvent === 'off'
      ? 'off'
      : requestedEvent === 'cyber' ||
          requestedEvent === 'prediction' ||
          requestedEvent === 'human' ||
          requestedEvent === 'cycle'
        ? requestedEvent
        : defaultCityFeatures.eventMode

  return {
    atmosphereEnabled: params.get('atmosphere') !== 'off',
    eventFamilies: {
      cyber: params.get('cyber') !== 'off',
      human: params.get('human') !== 'off',
      prediction: params.get('prediction') !== 'off',
    },
    eventMode,
    eventPhase: params.get('eventPhase'),
    guardianEnabled: params.get('guardian') !== 'off',
    narrativeMode,
    scanMode,
  }
}

export function useCityFeatures() {
  const search = useSyncExternalStore(subscribe, getSearch, () => '')

  return useMemo(() => resolveCityFeatures(search), [search])
}
