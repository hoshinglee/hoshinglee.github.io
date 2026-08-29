export type MicroEventFamily = 'cyber' | 'prediction' | 'human'
export type MicroEventMode = 'rare' | 'off' | MicroEventFamily | 'cycle'

export interface MicroEventPhase {
  duration: number
  id: string
}

export interface MicroEventDefinition {
  family: MicroEventFamily
  phases: MicroEventPhase[]
  weight: number
}

export interface MicroEventFrame {
  active: boolean
  eventProgress: number
  family: MicroEventFamily | null
  phase: string | null
  phaseProgress: number
  runId: number
}

export interface MicroEventFrameRef {
  current: MicroEventFrame
}

export interface MicroEventFamilyFlags {
  cyber: boolean
  human: boolean
  prediction: boolean
}

export interface MicroEventSchedulerConfig {
  cooldown: [number, number]
  debugPhase: string | null
  families: MicroEventFamilyFlags
  firstDelay: [number, number]
  mode: MicroEventMode
  seed: string
}
