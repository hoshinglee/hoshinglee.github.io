import { useMemo, useRef, useState, type ReactNode } from 'react'
import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import {
  Color,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  PointLight,
  ShaderMaterial,
} from 'three'

import {
  cityPalette,
  guardianConfig,
  type GuardianScanMode,
} from './config'

interface GuardianProps {
  reducedMotion: boolean
  restrained: boolean
  scanMode: GuardianScanMode
  segments: number
}

const scanVertexShader = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const scanFragmentShader = `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    float edgeX = smoothstep(0.0, 0.22, vUv.x) * (1.0 - smoothstep(0.78, 1.0, vUv.x));
    float edgeY = smoothstep(0.0, 0.48, vUv.y) * (1.0 - smoothstep(0.52, 1.0, vUv.y));
    gl_FragColor = vec4(uColor, edgeX * edgeY * uOpacity);
  }
`

function ScanAnnotation({
  children,
  position,
}: {
  children: ReactNode
  position: [number, number, number]
}) {
  return (
    <Html center position={position} style={{ pointerEvents: 'none' }} zIndexRange={[1, 0]}>
      <div className="scan-label" aria-hidden="true">
        {children}
      </div>
    </Html>
  )
}

export function Guardian({
  reducedMotion,
  restrained,
  scanMode,
  segments,
}: GuardianProps) {
  const groupRef = useRef<Group>(null)
  const shellRef = useRef<MeshBasicMaterial>(null)
  const traceRef = useRef<MeshBasicMaterial>(null)
  const scanMaterialRef = useRef<ShaderMaterial>(null)
  const scanPlaneRef = useRef<Mesh>(null)
  const lightRef = useRef<PointLight>(null)
  const activeRef = useRef(false)
  const [scanActive, setScanActive] = useState(false)
  const scanUniforms = useMemo(
    () => ({
      uColor: { value: new Color(cityPalette.cool) },
      uOpacity: { value: 0 },
    }),
    [],
  )

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime()
    let scanProgress = -1

    if (!reducedMotion && scanMode === 'preview') {
      const previewElapsed = elapsed - 0.9
      if (previewElapsed >= 0) scanProgress = 0.48
    }

    if (!reducedMotion && scanMode === 'rare' && elapsed >= guardianConfig.scan.firstDelay) {
      const cycle = (elapsed - guardianConfig.scan.firstDelay) % guardianConfig.scan.interval
      if (cycle <= guardianConfig.scan.duration) {
        scanProgress = cycle / guardianConfig.scan.duration
      }
    }

    const isActive = scanProgress >= 0
    if (activeRef.current !== isActive) {
      activeRef.current = isActive
      setScanActive(isActive)
    }

    if (groupRef.current) {
      const drift = reducedMotion ? 0 : Math.sin(elapsed * 0.085) * guardianConfig.driftAmplitude
      groupRef.current.position.y = guardianConfig.position[1] + drift
      groupRef.current.rotation.x = 0.16
      groupRef.current.rotation.y = -0.18 + (reducedMotion ? 0 : Math.sin(elapsed * 0.035) * 0.028)
      groupRef.current.rotation.z = 0.44 + (reducedMotion ? 0 : elapsed * guardianConfig.rotationSpeed)
    }

    const pulse = isActive ? Math.sin(scanProgress * Math.PI) : 0
    if (shellRef.current) shellRef.current.opacity = 0.1 + pulse * 0.18
    if (traceRef.current) traceRef.current.opacity = 0.08 + pulse * 0.62
    if (lightRef.current) lightRef.current.intensity = 0.16 + pulse * 0.82

    if (scanPlaneRef.current && scanMaterialRef.current) {
      scanPlaneRef.current.position.y = isActive
        ? MathUtils.lerp(20, 2.8, MathUtils.smootherstep(scanProgress, 0, 1))
        : 20
      scanPlaneRef.current.position.z = isActive ? MathUtils.lerp(-31, -25, scanProgress) : -31
      const opacityUniform = scanMaterialRef.current.uniforms.uOpacity
      if (opacityUniform) opacityUniform.value = pulse * 0.18
    }
  })

  return (
    <>
      <group ref={groupRef} position={guardianConfig.position}>
        <mesh>
          <torusGeometry
            args={[
              guardianConfig.radius,
              guardianConfig.tube,
              12,
              segments,
              guardianConfig.arc,
            ]}
          />
          <meshBasicMaterial color={cityPalette.guardian} fog={false} />
        </mesh>

        <mesh scale={1.025}>
          <torusGeometry
            args={[
              guardianConfig.radius,
              guardianConfig.tube,
              8,
              segments,
              guardianConfig.arc,
            ]}
          />
          <meshBasicMaterial
            ref={shellRef}
            color={cityPalette.coolDim}
            depthWrite={false}
            fog={false}
            opacity={0.1}
            toneMapped={false}
            transparent
            wireframe
          />
        </mesh>

        {!restrained ? (
          <>
            <mesh>
              <torusGeometry
                args={[
                  guardianConfig.radius - 0.08,
                  0.065,
                  6,
                  segments,
                  guardianConfig.arc,
                ]}
              />
              <meshBasicMaterial
                ref={traceRef}
                color={cityPalette.cool}
                depthWrite={false}
                fog={false}
                opacity={0.08}
                toneMapped={false}
                transparent
              />
            </mesh>

            <pointLight
              ref={lightRef}
              color={cityPalette.cool}
              decay={2}
              distance={46}
              intensity={0.16}
            />
          </>
        ) : null}
      </group>

      {!restrained ? (
        <mesh ref={scanPlaneRef} position={[14, 20, -31]} rotation={[0.02, -0.04, -0.08]}>
          <planeGeometry args={[30, 3.8]} />
          <shaderMaterial
            ref={scanMaterialRef}
            depthWrite={false}
            fog={false}
            fragmentShader={scanFragmentShader}
            transparent
            uniforms={scanUniforms}
            vertexShader={scanVertexShader}
          />
        </mesh>
      ) : null}

      {scanActive && !restrained ? (
        <>
          <ScanAnnotation position={[15.5, 10.5, -22]}>
            <span>OBSERVE</span>
            <span>ENTITY 183921</span>
          </ScanAnnotation>
          <ScanAnnotation position={[21, 7, -30]}>
            <span>CONFIDENCE</span>
            <span>0.83</span>
          </ScanAnnotation>
        </>
      ) : null}
    </>
  )
}
