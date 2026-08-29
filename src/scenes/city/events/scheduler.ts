import { between, createSeededRandom } from '../random'
import { getEventDuration, microEventDefinitions } from './definitions'
import type {
  MicroEventDefinition,
  MicroEventFamily,
  MicroEventFrame,
  MicroEventSchedulerConfig,
} from './types'

export const quietMicroEventFrame: MicroEventFrame = {
  active: false,
  eventProgress: 0,
  family: null,
  phase: null,
  phaseProgress: 0,
  runId: 0,
}

interface ActiveEvent {
  definition: MicroEventDefinition
  runId: number
  startedAt: number
}

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value))
}

export class MicroEventScheduler {
  private active: ActiveEvent | null = null
  private cycleIndex = 0
  private lastFamily: MicroEventFamily | null = null
  private nextStart: number
  private readonly random: () => number
  private runId = 0

  constructor(private readonly config: MicroEventSchedulerConfig) {
    this.random = createSeededRandom(config.seed)
    this.nextStart = between(this.random, config.firstDelay[0], config.firstDelay[1])
  }

  update(elapsed: number): MicroEventFrame {
    if (this.config.mode === 'off') return quietMicroEventFrame

    const debugFamily = this.getDebugFamily()
    if (debugFamily && this.config.debugPhase) {
      return {
        active: true,
        eventProgress: 0.58,
        family: debugFamily,
        phase: this.resolveDebugPhase(debugFamily, this.config.debugPhase),
        phaseProgress: 0.58,
        runId: 1,
      }
    }

    if (!this.active && elapsed >= this.nextStart) {
      const family = this.chooseFamily()
      if (!family) return quietMicroEventFrame
      this.runId += 1
      this.active = {
        definition: microEventDefinitions[family],
        runId: this.runId,
        startedAt: elapsed,
      }
      this.lastFamily = family
    }

    if (!this.active) return quietMicroEventFrame

    const eventElapsed = elapsed - this.active.startedAt
    const duration = getEventDuration(this.active.definition)
    if (eventElapsed >= duration) {
      this.active = null
      this.nextStart = elapsed + between(
        this.random,
        this.config.cooldown[0],
        this.config.cooldown[1],
      )
      return quietMicroEventFrame
    }

    let phaseStart = 0
    for (const phase of this.active.definition.phases) {
      const phaseEnd = phaseStart + phase.duration
      if (eventElapsed < phaseEnd) {
        return {
          active: true,
          eventProgress: clamp01(eventElapsed / duration),
          family: this.active.definition.family,
          phase: phase.id,
          phaseProgress: clamp01((eventElapsed - phaseStart) / phase.duration),
          runId: this.active.runId,
        }
      }
      phaseStart = phaseEnd
    }

    return quietMicroEventFrame
  }

  private getDebugFamily(): MicroEventFamily | null {
    if (
      this.config.mode === 'cyber' ||
      this.config.mode === 'prediction' ||
      this.config.mode === 'human'
    ) {
      return this.config.families[this.config.mode] ? this.config.mode : null
    }
    return null
  }

  private resolveDebugPhase(family: MicroEventFamily, requestedPhase: string) {
    const definition = microEventDefinitions[family]
    return definition.phases.some((phase) => phase.id === requestedPhase)
      ? requestedPhase
      : definition.phases[Math.floor(definition.phases.length / 2)]?.id ?? null
  }

  private chooseFamily(): MicroEventFamily | null {
    if (
      this.config.mode === 'cyber' ||
      this.config.mode === 'prediction' ||
      this.config.mode === 'human'
    ) {
      return this.config.families[this.config.mode] ? this.config.mode : null
    }

    const enabled = (Object.keys(microEventDefinitions) as MicroEventFamily[]).filter(
      (family) => this.config.families[family],
    )
    if (enabled.length === 0) return null

    if (this.config.mode === 'cycle') {
      const family = enabled[this.cycleIndex % enabled.length] ?? null
      this.cycleIndex += 1
      return family
    }

    const candidates = enabled.length > 1
      ? enabled.filter((family) => family !== this.lastFamily)
      : enabled
    const totalWeight = candidates.reduce(
      (total, family) => total + microEventDefinitions[family].weight,
      0,
    )
    let selection = this.random() * totalWeight
    for (const family of candidates) {
      selection -= microEventDefinitions[family].weight
      if (selection <= 0) return family
    }
    return candidates.at(-1) ?? null
  }
}
