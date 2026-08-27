import type { CityQualityConfig } from './config'
import { between, createSeededRandom } from './random'

export interface TowerSpec {
  id: number
  column: number
  row: number
  x: number
  z: number
  width: number
  depth: number
  height: number
  yaw: number
  tierHeight: number
  tierScale: number
  crownHeight: number
  lightBands: number
  lightOffset: number
  tone: number
}

export interface BridgeSpec {
  x: number
  y: number
  z: number
  length: number
  yaw: number
}

export interface CityLayout {
  towers: TowerSpec[]
  bridges: BridgeSpec[]
  ghosts: TowerSpec[]
}

export function generateCity(seed: string, config: CityQualityConfig): CityLayout {
  const random = createSeededRandom(seed)
  const towers: TowerSpec[] = []
  const byCell = new Map<string, TowerSpec>()
  const columnMidpoint = (config.columns - 1) / 2
  const spacingX = 3.15
  const spacingZ = 3.05

  for (let row = 0; row < config.rows; row += 1) {
    for (let column = 0; column < config.columns; column += 1) {
      const normalizedColumn = (column - columnMidpoint) / Math.max(columnMidpoint, 1)
      const isHeroSide = normalizedColumn < -0.35 && row < 8
      const foregroundOpening = row < 2 ? 0.18 : 0
      const coverage = config.coverage - (isHeroSide ? 0.35 : 0) - foregroundOpening

      if (random() > coverage) continue

      const streetOffset = Math.floor(column / 4) * 0.7
      const x =
        (column - columnMidpoint) * spacingX + 6 + streetOffset + between(random, -0.48, 0.48)
      const z = -row * spacingZ - 8 + between(random, -0.4, 0.4)
      const centreBias = Math.max(0, 1 - Math.abs(x - 7) / 18)
      const depthBias = Math.min(row / 9, 1)
      const landmark = random() > 0.94 ? between(random, 8, 16) : 0
      const rawHeight =
        3.4 + Math.pow(random(), 1.65) * 13 + centreBias * 5.8 + depthBias * 2.6 + landmark
      const foregroundScale = row === 0 ? 0.48 : row === 1 ? 0.68 : row === 2 ? 0.84 : 1
      const height = rawHeight * foregroundScale
      const width = between(random, 1.15, 2.85) * (landmark > 0 ? 1.18 : 1)
      const depth = between(random, 1.2, 3.05) * (landmark > 0 ? 1.16 : 1)
      const hasTier = height > 9 && random() > 0.22
      const tower: TowerSpec = {
        id: towers.length,
        column,
        row,
        x,
        z,
        width,
        depth,
        height,
        yaw: between(random, -0.035, 0.035),
        tierHeight: hasTier ? height * between(random, 0.2, 0.38) : 0,
        tierScale: between(random, 0.48, 0.78),
        crownHeight: height > 13 && random() > 0.58 ? between(random, 0.7, 2.8) : 0,
        lightBands: random() > 0.18 ? Math.floor(between(random, 2, 6)) : 0,
        lightOffset: between(random, 0.2, 0.76),
        tone: random(),
      }

      towers.push(tower)
      byCell.set(`${column}:${row}`, tower)
    }
  }

  const bridges: BridgeSpec[] = []

  for (let row = 2; row < config.rows - 2; row += 3) {
    for (let column = 0; column < config.columns - 1; column += 1) {
      if (random() > 0.4) continue

      const origin = byCell.get(`${column}:${row}`)
      const destination = byCell.get(`${column + 1}:${row}`)
      if (!origin || !destination) continue

      const length = Math.abs(destination.x - origin.x) - (origin.width + destination.width) * 0.32
      if (length < 0.9) continue

      bridges.push({
        x: (origin.x + destination.x) / 2,
        y: Math.min(origin.height, destination.height) * between(random, 0.42, 0.66),
        z: (origin.z + destination.z) / 2,
        length,
        yaw: 0,
      })
    }
  }

  const ghostCandidates = towers
    .filter((tower) => tower.height > 12 && tower.x > -2 && tower.row > 2)
    .sort((a, b) => b.height - a.height)
  const ghosts: TowerSpec[] = []
  const candidatePool = [...ghostCandidates]

  while (ghosts.length < config.ghostCount && candidatePool.length > 0) {
    const index = Math.floor(random() * candidatePool.length)
    const [candidate] = candidatePool.splice(index, 1)
    if (candidate) ghosts.push(candidate)
  }

  return { towers, bridges, ghosts }
}
