import { useMemo, useSyncExternalStore } from 'react'

import {
  defaultCityFeatures,
  type CityFeatureConfig,
  type GuardianScanMode,
  type NarrativeMode,
} from './config'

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

  return {
    atmosphereEnabled: params.get('atmosphere') !== 'off',
    guardianEnabled: params.get('guardian') !== 'off',
    narrativeMode,
    scanMode,
  }
}

export function useCityFeatures() {
  const search = useSyncExternalStore(subscribe, getSearch, () => '')

  return useMemo(() => resolveCityFeatures(search), [search])
}
