import { useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { useThree } from '@react-three/fiber'

import type { PortfolioSceneProps } from '../types'
import { cityPalette, cityQuality } from './config'
import { CityWorld } from './CityWorld'
import { useCityFeatures } from './useCityFeatures'

export default function CityScene({
  active,
  onFailure,
  quality,
  reducedMotion,
  scrollProgress,
}: PortfolioSceneProps) {
  const config = cityQuality[quality]
  const features = useCityFeatures()
  const lowMotion = reducedMotion || quality === 'low'

  return (
    <Canvas
      camera={{ fov: 46, near: 0.1, far: 120, position: [14, 9, 24] }}
      dpr={config.dpr}
      frameloop={active && !lowMotion ? 'always' : 'demand'}
      gl={{
        alpha: true,
        antialias: config.antialias,
        powerPreference: quality === 'low' ? 'low-power' : 'high-performance',
        preserveDrawingBuffer: false,
        stencil: false,
      }}
      onCreated={({ gl }) => gl.setClearColor(cityPalette.background, 0)}
      performance={{ min: 0.55 }}
    >
      <WebGLContextObserver onFailure={onFailure} />
      <CityWorld
        features={features}
        quality={quality}
        reducedMotion={reducedMotion}
        scrollProgress={scrollProgress}
      />
    </Canvas>
  )
}

function WebGLContextObserver({ onFailure }: { onFailure: () => void }) {
  const canvas = useThree((state) => state.gl.domElement)

  useEffect(() => {
    canvas.addEventListener('webglcontextlost', onFailure)
    return () => canvas.removeEventListener('webglcontextlost', onFailure)
  }, [canvas, onFailure])

  return null
}
