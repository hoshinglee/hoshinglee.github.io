import type { SceneQuality } from '../types'

export interface CityQualityConfig {
  columns: number
  rows: number
  coverage: number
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
    particles: 300,
    trafficPoints: 18,
    ghostCount: 7,
    dpr: [1, 1.75],
    antialias: true,
  },
}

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
} as const
