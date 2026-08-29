import type { SceneQuality } from '../types'
import type {
  MicroEventFamilyFlags,
  MicroEventMode,
} from './events/types'

export interface CityQualityConfig {
  columns: number
  rows: number
  coverage: number
  guardianSegments: number
  hazeLayers: number
  particles: number
  trafficPoints: number
  ghostCount: number
  dpr: [number, number]
  antialias: boolean
}

export const CITY_SEED = 'uncertain-megacity-v1'

export const cityQuality: Record<SceneQuality, CityQualityConfig> = {
  low: {
    columns: 8,
    rows: 13,
    coverage: 0.82,
    guardianSegments: 64,
    hazeLayers: 2,
    particles: 90,
    trafficPoints: 7,
    ghostCount: 3,
    dpr: [1, 1.15],
    antialias: false,
  },
  medium: {
    columns: 11,
    rows: 19,
    coverage: 0.88,
    guardianSegments: 96,
    hazeLayers: 3,
    particles: 180,
    trafficPoints: 12,
    ghostCount: 5,
    dpr: [1, 1.45],
    antialias: true,
  },
  high: {
    columns: 14,
    rows: 23,
    coverage: 0.91,
    guardianSegments: 128,
    hazeLayers: 4,
    particles: 300,
    trafficPoints: 18,
    ghostCount: 7,
    dpr: [1, 1.75],
    antialias: true,
  },
}

export type GuardianScanMode = 'rare' | 'off' | 'preview'
export type NarrativeMode = 'scroll' | 'off' | 'mess' | 'structure' | 'decision'

export interface CityFeatureConfig {
  atmosphereEnabled: boolean
  eventFamilies: MicroEventFamilyFlags
  eventMode: MicroEventMode
  eventPhase: string | null
  guardianEnabled: boolean
  narrativeMode: NarrativeMode
  scanMode: GuardianScanMode
}

export const defaultCityFeatures: CityFeatureConfig = {
  atmosphereEnabled: true,
  eventFamilies: {
    cyber: true,
    human: true,
    prediction: true,
  },
  eventMode: 'rare',
  eventPhase: null,
  guardianEnabled: true,
  narrativeMode: 'scroll',
  scanMode: 'rare',
}

export const microEventConfig = {
  cooldown: [54, 86] as [number, number],
  firstDelay: [24, 36] as [number, number],
  previewCooldown: [1.5, 1.5] as [number, number],
  previewFirstDelay: [0.8, 0.8] as [number, number],
  seed: `${CITY_SEED}-micro-events`,
} as const

export const guardianConfig = {
  position: [22, 22.5, -48] as [number, number, number],
  radius: 8,
  tube: 0.86,
  arc: Math.PI * 1.78,
  driftAmplitude: 0.24,
  rotationSpeed: 0.006,
  scan: {
    duration: 3.2,
    firstDelay: 18,
    interval: 58,
  },
} as const

export const cityPalette = {
  background: '#061015',
  ground: '#050b0f',
  tower: '#344e54',
  towerSecondary: '#29434a',
  towerDark: '#14262c',
  cool: '#6cc9d6',
  coolDim: '#356f79',
  warm: '#b78352',
  fog: '#0a181d',
  guardian: '#02080b',
  haze: '#244c53',
} as const
