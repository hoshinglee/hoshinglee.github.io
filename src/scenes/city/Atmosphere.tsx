import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { BufferAttribute, Points, PointsMaterial } from 'three'

import { cityPalette } from './config'
import {
  getDecisionWeight,
  getStructureWeight,
  type NarrativeProgressRef,
} from './narrative'
import { between, createSeededRandom } from './random'

interface AtmosphereProps {
  narrativeProgress: NarrativeProgressRef
  particleCount: number
  trafficCount: number
  reducedMotion: boolean
}

export function Atmosphere({
  narrativeProgress,
  particleCount,
  trafficCount,
  reducedMotion,
}: AtmosphereProps) {
  const trafficRef = useRef<Points>(null)
  const particlesMaterialRef = useRef<PointsMaterial>(null)
  const particles = useMemo(() => {
    const random = createSeededRandom('uncertain-megacity-atmosphere')
    const positions = new Float32Array(particleCount * 3)

    for (let index = 0; index < particleCount; index += 1) {
      positions[index * 3] = between(random, -10, 27)
      positions[index * 3 + 1] = between(random, 1.5, 22)
      positions[index * 3 + 2] = between(random, -58, 6)
    }

    return positions
  }, [particleCount])
  const traffic = useMemo(() => {
    const random = createSeededRandom('uncertain-megacity-traffic')
    const positions = new Float32Array(trafficCount * 3)
    const speeds = new Float32Array(trafficCount)

    for (let index = 0; index < trafficCount; index += 1) {
      positions[index * 3] = between(random, 1, 22)
      positions[index * 3 + 1] = between(random, 1.1, 10.5)
      positions[index * 3 + 2] = between(random, -52, 2)
      speeds[index] = between(random, 0.55, 1.5)
    }

    return { positions, speeds }
  }, [trafficCount])

  useFrame((_, delta) => {
    if (particlesMaterialRef.current) {
      const structure = getStructureWeight(narrativeProgress.current)
      const decision = getDecisionWeight(narrativeProgress.current)
      particlesMaterialRef.current.opacity = 0.2 - structure * 0.075 - decision * 0.025
    }

    if (reducedMotion || !trafficRef.current) return

    const attribute = trafficRef.current.geometry.attributes.position as BufferAttribute
    const positions = attribute.array as Float32Array
    for (let index = 0; index < trafficCount; index += 1) {
      const zIndex = index * 3 + 2
      const nextZ = (positions[zIndex] ?? -54) + (traffic.speeds[index] ?? 0) * delta
      positions[zIndex] = nextZ > 5 ? -54 : nextZ
    }
    attribute.needsUpdate = true
  })

  return (
    <group>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[particles, 3]} />
        </bufferGeometry>
        <pointsMaterial
          ref={particlesMaterialRef}
          color={cityPalette.cool}
          depthWrite={false}
          opacity={0.2}
          size={0.055}
          sizeAttenuation
          transparent
        />
      </points>

      <points ref={trafficRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[traffic.positions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color={cityPalette.warm}
          depthWrite={false}
          opacity={0.74}
          size={0.11}
          sizeAttenuation
          toneMapped={false}
          transparent
        />
      </points>
    </group>
  )
}
