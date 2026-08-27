import { useMemo } from 'react'

import type { SceneQuality } from '../types'
import { Atmosphere } from './Atmosphere'
import { CameraRig } from './CameraRig'
import { CITY_SEED, cityPalette, cityQuality } from './config'
import { generateCity } from './generateCity'
import { Infrastructure } from './Infrastructure'
import { InstancedCity } from './InstancedCity'
import { Megastructures } from './Megastructures'

interface CityWorldProps {
  quality: SceneQuality
  reducedMotion: boolean
}

export function CityWorld({ quality, reducedMotion }: CityWorldProps) {
  const config = cityQuality[quality]
  const layout = useMemo(() => generateCity(`${CITY_SEED}-${quality}`, config), [config, quality])

  return (
    <>
      <fog attach="fog" args={[cityPalette.fog, 22, 84]} />
      <ambientLight color="#a9cbd0" intensity={0.9} />
      <directionalLight color="#8ccbd2" intensity={1.7} position={[8, 18, 12]} />
      <directionalLight color="#765f55" intensity={0.52} position={[-12, 8, -20]} />

      <mesh position={[5, -0.18, -25]} rotation={[-Math.PI / 2, 0, 0]} scale={[70, 90, 1]}>
        <planeGeometry />
        <meshStandardMaterial color={cityPalette.ground} metalness={0.15} roughness={0.94} />
      </mesh>

      <InstancedCity layout={layout} />
      <Megastructures />
      <Infrastructure />
      <Atmosphere
        particleCount={config.particles}
        trafficCount={config.trafficPoints}
        reducedMotion={reducedMotion}
      />
      <CameraRig reducedMotion={reducedMotion} />
    </>
  )
}
