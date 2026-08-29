import type { MicroEventDefinition, MicroEventFamily } from './types'

export const microEventDefinitions: Record<MicroEventFamily, MicroEventDefinition> = {
  cyber: {
    family: 'cyber',
    weight: 0.42,
    phases: [
      { id: 'normal', duration: 1.8 },
      { id: 'reroute', duration: 1.7 },
      { id: 'duplicate', duration: 1.5 },
      { id: 'downstream', duration: 1.7 },
      { id: 'exit', duration: 1.3 },
    ],
  },
  prediction: {
    family: 'prediction',
    weight: 0.36,
    phases: [
      { id: 'tracking', duration: 2 },
      { id: 'diverge', duration: 2.1 },
      { id: 'confidence', duration: 1.6 },
      { id: 'invalidate', duration: 1.6 },
      { id: 'fade', duration: 1.2 },
    ],
  },
  human: {
    family: 'human',
    weight: 0.22,
    phases: [
      { id: 'route', duration: 1.7 },
      { id: 'revision-one', duration: 1.6 },
      { id: 'pause', duration: 2.2 },
      { id: 'revision-two', duration: 1.7 },
      { id: 'outlier', duration: 1.6 },
      { id: 'fade', duration: 1.1 },
    ],
  },
}

export function getEventDuration(definition: MicroEventDefinition) {
  return definition.phases.reduce((total, phase) => total + phase.duration, 0)
}
