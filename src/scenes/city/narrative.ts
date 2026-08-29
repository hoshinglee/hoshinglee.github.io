import { MathUtils } from 'three'

export interface NarrativeProgressRef {
  current: number
}

export interface NarrativeWeights {
  decision: number
  structure: number
}

export function getNarrativeWeights(progress: number): NarrativeWeights {
  return {
    structure: MathUtils.smootherstep(progress, 0.12, 0.68),
    decision: MathUtils.smootherstep(progress, 0.62, 0.96),
  }
}
