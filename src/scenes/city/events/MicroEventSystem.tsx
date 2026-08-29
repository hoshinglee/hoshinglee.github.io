import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'

import { microEventConfig, type CityFeatureConfig } from '../config'
import { CyberIntrusion } from './CyberIntrusion'
import { HumanAnomaly } from './HumanAnomaly'
import { PredictionInvalidated } from './PredictionInvalidated'
import { MicroEventScheduler, quietMicroEventFrame } from './scheduler'

interface MicroEventSystemProps {
  features: CityFeatureConfig
}

export function MicroEventSystem({ features }: MicroEventSystemProps) {
  const scheduler = useMemo(() => {
    const isPreview = features.eventMode !== 'rare' && features.eventMode !== 'off'
    return new MicroEventScheduler({
      cooldown: isPreview
        ? microEventConfig.previewCooldown
        : microEventConfig.cooldown,
      debugPhase: features.eventPhase,
      families: features.eventFamilies,
      firstDelay: isPreview
        ? microEventConfig.previewFirstDelay
        : microEventConfig.firstDelay,
      mode: features.eventMode,
      seed: `${microEventConfig.seed}-${features.eventMode}`,
    })
  }, [features.eventFamilies, features.eventMode, features.eventPhase])
  const frameRef = useRef({ ...quietMicroEventFrame })

  useFrame(({ clock }) => {
    frameRef.current = scheduler.update(clock.getElapsedTime())
  }, -50)

  return (
    <group>
      {features.eventFamilies.cyber ? <CyberIntrusion frameRef={frameRef} /> : null}
      {features.eventFamilies.prediction ? (
        <PredictionInvalidated frameRef={frameRef} />
      ) : null}
      {features.eventFamilies.human ? <HumanAnomaly frameRef={frameRef} /> : null}
    </group>
  )
}
