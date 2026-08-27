import { Canvas } from '@react-three/fiber'

import type { PortfolioSceneProps } from '../types'
import { cityPalette, cityQuality } from './config'
import { CityWorld } from './CityWorld'

export default function CityScene({ quality, reducedMotion }: PortfolioSceneProps) {
  const config = cityQuality[quality]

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
      <CityWorld quality={quality} reducedMotion={reducedMotion} />
    </Canvas>
  )
}
