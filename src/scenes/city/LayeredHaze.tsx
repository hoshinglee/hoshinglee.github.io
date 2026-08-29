import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, ShaderMaterial } from 'three'

import { cityPalette } from './config'
import {
  getDecisionWeight,
  getStructureWeight,
  type NarrativeProgressRef,
} from './narrative'

interface LayeredHazeProps {
  layerCount: number
  narrativeProgress: NarrativeProgressRef
  reducedMotion: boolean
}

interface HazeLayerProps {
  narrativeProgress: NarrativeProgressRef
  opacity: number
  phase: number
  position: [number, number, number]
  reducedMotion: boolean
  scale: [number, number, number]
}

const hazeVertexShader = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const hazeFragmentShader = `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    vec2 centred = (vUv - 0.5) * vec2(0.82, 1.28);
    float edge = 1.0 - smoothstep(0.3, 0.72, length(centred));
    float drift = sin((vUv.x * 6.0 + vUv.y * 3.0 + uTime) * 3.14159) * 0.5 + 0.5;
    float density = edge * mix(0.72, 1.0, drift);
    gl_FragColor = vec4(uColor, density * uOpacity);
  }
`

const hazeLayers = [
  { opacity: 0.026, phase: 0.1, position: [9, 8.5, -19], scale: [42, 23, 1] },
  { opacity: 0.044, phase: 0.7, position: [10, 9, -34], scale: [46, 25, 1] },
  { opacity: 0.062, phase: 1.3, position: [11, 10, -49], scale: [50, 27, 1] },
  { opacity: 0.078, phase: 1.9, position: [12, 11, -64], scale: [54, 30, 1] },
] satisfies Array<{
  opacity: number
  phase: number
  position: [number, number, number]
  scale: [number, number, number]
}>

function HazeLayer({
  narrativeProgress,
  opacity,
  phase,
  position,
  reducedMotion,
  scale,
}: HazeLayerProps) {
  const materialRef = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({
      uColor: { value: new Color(cityPalette.haze) },
      uOpacity: { value: opacity },
      uTime: { value: phase },
    }),
    [opacity, phase],
  )

  useFrame(({ clock }) => {
    if (!materialRef.current) return
    const structure = getStructureWeight(narrativeProgress.current)
    const decision = getDecisionWeight(narrativeProgress.current)
    const opacityUniform = materialRef.current.uniforms.uOpacity
    if (opacityUniform) {
      opacityUniform.value = opacity * (1 - structure * 0.28 - decision * 0.08)
    }
    if (!reducedMotion) {
      const timeUniform = materialRef.current.uniforms.uTime
      if (timeUniform) timeUniform.value = phase + clock.getElapsedTime() * 0.008
    }
  })

  return (
    <mesh position={position} scale={scale}>
      <planeGeometry />
      <shaderMaterial
        ref={materialRef}
        depthWrite={false}
        fragmentShader={hazeFragmentShader}
        transparent
        uniforms={uniforms}
        vertexShader={hazeVertexShader}
      />
    </mesh>
  )
}

export function LayeredHaze({
  layerCount,
  narrativeProgress,
  reducedMotion,
}: LayeredHazeProps) {
  return (
    <group>
      {hazeLayers.slice(0, layerCount).map((layer) => (
        <HazeLayer
          key={layer.position[2]}
          narrativeProgress={narrativeProgress}
          opacity={layer.opacity}
          phase={layer.phase}
          position={layer.position}
          reducedMotion={reducedMotion}
          scale={layer.scale}
        />
      ))}
    </group>
  )
}
