import { MathUtils } from 'three'

export interface NarrativeProgressRef {
  current: number
}

export function getStructureWeight(progress: number) {
  return MathUtils.smootherstep(progress, 0.12, 0.68)
}

export function getDecisionWeight(progress: number) {
  return MathUtils.smootherstep(progress, 0.62, 0.96)
}
