import { lazy, Suspense, useMemo, useRef } from 'react'

import type { ScrollProgressSource } from '../scrollProgress'
import type { SceneQuality } from '../types'
import { AdaptiveFog } from './AdaptiveFog'
import { Atmosphere } from './Atmosphere'
import { CameraRig } from './CameraRig'
import {
  CITY_SEED,
  cityPalette,
  cityQuality,
  type CityFeatureConfig,
} from './config'
import { generateCity } from './generateCity'
import { Guardian } from './Guardian'
import { Infrastructure } from './Infrastructure'
import { InstancedCity } from './InstancedCity'
import { Megastructures } from './Megastructures'
import { NarrativeController } from './NarrativeController'
import { shouldEnableMicroEvents } from './events/capabilities'

const LayeredHaze = lazy(() =>
  import('./LayeredHaze').then((module) => ({ default: module.LayeredHaze })),
)
const ScrollNarrative = lazy(() =>
  import('./ScrollNarrative').then((module) => ({ default: module.ScrollNarrative })),
)
const MicroEventSystem = lazy(() =>
  import('./events/MicroEventSystem').then((module) => ({
    default: module.MicroEventSystem,
  })),
)

interface CityWorldProps {
  features: CityFeatureConfig
  quality: SceneQuality
  reducedMotion: boolean
  scrollProgress: ScrollProgressSource
}

export function CityWorld({
  features,
  quality,
  reducedMotion,
  scrollProgress,
}: CityWorldProps) {
  const config = cityQuality[quality]
  const layout = useMemo(() => generateCity(`${CITY_SEED}-${quality}`, config), [config, quality])
  const narrativeProgress = useRef(0)
  const lowMotion = reducedMotion || quality === 'low'

  return (
    <>
      <NarrativeController
        mode={features.narrativeMode}
        progressRef={narrativeProgress}
        reducedMotion={reducedMotion}
        source={scrollProgress}
      />
      {features.atmosphereEnabled ? <AdaptiveFog progress={narrativeProgress} /> : null}
      <ambientLight color="#a9cbd0" intensity={0.9} />
      <directionalLight color="#8ccbd2" intensity={1.7} position={[8, 18, 12]} />
      <directionalLight color="#765f55" intensity={0.52} position={[-12, 8, -20]} />

      <mesh position={[5, -0.18, -25]} rotation={[-Math.PI / 2, 0, 0]} scale={[70, 90, 1]}>
        <planeGeometry />
        <meshStandardMaterial color={cityPalette.ground} metalness={0.15} roughness={0.94} />
      </mesh>

      <InstancedCity layout={layout} narrativeProgress={narrativeProgress} />
      <Megastructures />
      <Infrastructure />
      {features.narrativeMode !== 'off' ? (
        <Suspense fallback={null}>
          <ScrollNarrative
            layout={layout}
            progress={narrativeProgress}
            quality={quality}
          />
        </Suspense>
      ) : null}
      {shouldEnableMicroEvents(features, quality, reducedMotion) ? (
        <Suspense fallback={null}>
          <MicroEventSystem features={features} />
        </Suspense>
      ) : null}
      {features.atmosphereEnabled ? (
        <>
          {quality !== 'low' ? (
            <Suspense fallback={null}>
              <LayeredHaze
                layerCount={config.hazeLayers}
                narrativeProgress={narrativeProgress}
                reducedMotion={lowMotion}
              />
            </Suspense>
          ) : null}
          <Atmosphere
            narrativeProgress={narrativeProgress}
            particleCount={config.particles}
            trafficCount={config.trafficPoints}
            reducedMotion={lowMotion}
          />
        </>
      ) : null}
      {features.guardianEnabled ? (
        <Guardian
          reducedMotion={lowMotion}
          restrained={quality === 'low'}
          scanMode={quality === 'low' ? 'off' : features.scanMode}
          segments={config.guardianSegments}
        />
      ) : null}
      <CameraRig reducedMotion={lowMotion} />
    </>
  )
}
