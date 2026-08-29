import { Canvas } from '@react-three/fiber'

import type { PortfolioSceneProps } from '../types'
import { cityPalette, cityQuality } from './config'
import { CityWorld } from './CityWorld'
import { useCityFeatures } from './useCityFeatures'

export default function CityScene({
  quality,
  reducedMotion,
  scrollProgress,
}: PortfolioSceneProps) {
  const config = cityQuality[quality]
  const features = useCityFeatures()

  return (
    <Canvas
      camera={{ fov: 46, near: 0.1, far: 120, position: [14, 9, 24] }}
      dpr={config.dpr}
      frameloop={reducedMotion ? 'demand' : 'always'}
      gl={{
        alpha: true,
        antialias: config.antialias,
        powerPreference: 'high-performance',
      }}
      onCreated={({ gl }) => gl.setClearColor(cityPalette.background, 0)}
      performance={{ min: 0.55 }}
    >
      <CityWorld
        features={features}
        quality={quality}
        reducedMotion={reducedMotion}
        scrollProgress={scrollProgress}
      />
    </Canvas>
  )
}
