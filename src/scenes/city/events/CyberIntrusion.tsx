import { useMemo, useRef } from 'react'
import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import {
  BufferAttribute,
  BufferGeometry,
  Float32BufferAttribute,
  LineBasicMaterial,
  MathUtils,
  Points,
  PointsMaterial,
  Vector3,
} from 'three'

import { cityPalette } from '../config'
import type { MicroEventFrameRef } from './types'

interface CyberIntrusionProps {
  frameRef: MicroEventFrameRef
}

const nodes = [
  new Vector3(7, 2.6, -11),
  new Vector3(11.5, 4.2, -17),
  new Vector3(16, 3.7, -23),
  new Vector3(12.5, 7.2, -29),
  new Vector3(21.5, 5.8, -31),
  new Vector3(25.5, 8.4, -39),
]
const exitPoint = new Vector3(29, 10.5, -48)

function makeSegments(pairs: Array<[number, number]>) {
  const positions = pairs.flatMap(([from, to]) => {
    const start = nodes[from]
    const end = nodes[to]
    return start && end ? [...start.toArray(), ...end.toArray()] : []
  })
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  return geometry
}

function pointOnSegment(
  target: Vector3,
  start: Vector3,
  end: Vector3,
  progress: number,
) {
  return target.lerpVectors(start, end, MathUtils.clamp(progress, 0, 1))
}

function setElementOpacity(element: HTMLDivElement | null, opacity: number) {
  if (element) element.style.opacity = String(MathUtils.clamp(opacity, 0, 1))
}

export function CyberIntrusion({ frameRef }: CyberIntrusionProps) {
  const ambientRef = useRef<Points>(null)
  const anomalyRef = useRef<Points>(null)
  const anomalyMaterialRef = useRef<PointsMaterial>(null)
  const downstreamMaterialRef = useRef<LineBasicMaterial>(null)
  const reusedLabelRef = useRef<HTMLDivElement>(null)
  const lateralLabelRef = useRef<HTMLDivElement>(null)
  const exitLabelRef = useRef<HTMLDivElement>(null)
  const networkGeometry = useMemo(
    () => makeSegments([[0, 1], [1, 2], [2, 3], [2, 4], [3, 4]]),
    [],
  )
  const downstreamGeometry = useMemo(() => makeSegments([[4, 5]]), [])
  const nodePositions = useMemo(
    () => new Float32Array(nodes.flatMap((node) => node.toArray())),
    [],
  )
  const ambientPositions = useMemo(() => new Float32Array(6), [])
  const anomalyPositions = useMemo(() => new Float32Array(6), [])
  const workingPoints = useMemo(
    () => ({
      ambientA: new Vector3(),
      ambientB: new Vector3(),
      duplicate: new Vector3(),
      primary: new Vector3(),
    }),
    [],
  )

  useFrame(({ clock }) => {
    const ambientAttribute = ambientRef.current?.geometry.attributes.position as
      | BufferAttribute
      | undefined
    if (ambientAttribute) {
      const positions = ambientAttribute.array as Float32Array
      const time = clock.getElapsedTime() * 0.12
      const first = pointOnSegment(
        workingPoints.ambientA,
        nodes[0]!,
        nodes[1]!,
        time % 1,
      )
      const second = pointOnSegment(
        workingPoints.ambientB,
        nodes[2]!,
        nodes[4]!,
        (time * 0.72 + 0.38) % 1,
      )
      first.toArray(positions, 0)
      second.toArray(positions, 3)
      ambientAttribute.needsUpdate = true
    }

    const frame = frameRef.current
    const active = frame.active && frame.family === 'cyber'
    const primary = workingPoints.primary.copy(nodes[0]!)
    const duplicate = workingPoints.duplicate.copy(nodes[0]!)
    let duplicateOpacity = 0
    let eventOpacity = active ? 0.9 : 0
    let downstreamOpacity = 0.08

    if (active) {
      const progress = frame.phaseProgress
      if (frame.phase === 'normal') {
        pointOnSegment(primary, nodes[0]!, nodes[1]!, progress)
        eventOpacity *= MathUtils.smoothstep(progress, 0, 0.25)
      } else if (frame.phase === 'reroute') {
        pointOnSegment(primary, nodes[1]!, nodes[4]!, progress)
      } else if (frame.phase === 'duplicate') {
        pointOnSegment(primary, nodes[4]!, nodes[3]!, progress)
        pointOnSegment(duplicate, nodes[4]!, nodes[2]!, progress)
        duplicateOpacity = MathUtils.smoothstep(progress, 0.08, 0.36)
      } else if (frame.phase === 'downstream') {
        pointOnSegment(primary, nodes[3]!, nodes[5]!, progress)
        pointOnSegment(duplicate, nodes[2]!, nodes[4]!, progress)
        duplicateOpacity = 0.66 * (1 - progress * 0.35)
        downstreamOpacity = 0.18 + Math.sin(progress * Math.PI) * 0.62
      } else if (frame.phase === 'exit') {
        pointOnSegment(primary, nodes[5]!, exitPoint, progress)
        eventOpacity *= 1 - MathUtils.smoothstep(progress, 0.55, 1)
        downstreamOpacity = 0.28 * (1 - progress)
      }
    }

    const anomalyAttribute = anomalyRef.current?.geometry.attributes.position as
      | BufferAttribute
      | undefined
    if (anomalyAttribute) {
      const positions = anomalyAttribute.array as Float32Array
      primary.toArray(positions, 0)
      duplicate.toArray(positions, 3)
      anomalyAttribute.needsUpdate = true
    }
    if (anomalyMaterialRef.current) {
      anomalyMaterialRef.current.opacity = eventOpacity
    }
    if (anomalyRef.current) {
      anomalyRef.current.geometry.setDrawRange(0, duplicateOpacity > 0 ? 2 : 1)
    }
    if (downstreamMaterialRef.current) {
      downstreamMaterialRef.current.opacity = downstreamOpacity
    }

    setElementOpacity(
      reusedLabelRef.current,
      frame.phase === 'duplicate' ? eventOpacity * duplicateOpacity : 0,
    )
    setElementOpacity(
      lateralLabelRef.current,
      frame.phase === 'reroute' || frame.phase === 'downstream' ? eventOpacity * 0.78 : 0,
    )
    setElementOpacity(
      exitLabelRef.current,
      frame.phase === 'exit' ? eventOpacity * 0.82 : 0,
    )
  })

  return (
    <group>
      <lineSegments geometry={networkGeometry}>
        <lineBasicMaterial
          color={cityPalette.coolDim}
          depthTest={false}
          depthWrite={false}
          opacity={0.1}
          toneMapped={false}
          transparent
        />
      </lineSegments>
      <lineSegments geometry={downstreamGeometry}>
        <lineBasicMaterial
          ref={downstreamMaterialRef}
          color={cityPalette.warm}
          depthTest={false}
          depthWrite={false}
          opacity={0.08}
          toneMapped={false}
          transparent
        />
      </lineSegments>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[nodePositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color={cityPalette.coolDim}
          depthTest={false}
          depthWrite={false}
          opacity={0.25}
          size={0.09}
          sizeAttenuation
          toneMapped={false}
          transparent
        />
      </points>
      <points ref={ambientRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[ambientPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color={cityPalette.cool}
          depthTest={false}
          depthWrite={false}
          opacity={0.42}
          size={0.1}
          sizeAttenuation
          toneMapped={false}
          transparent
        />
      </points>
      <points ref={anomalyRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[anomalyPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          ref={anomalyMaterialRef}
          color="#d7aa70"
          depthTest={false}
          depthWrite={false}
          opacity={0}
          size={0.18}
          sizeAttenuation
          toneMapped={false}
          transparent
        />
      </points>

      <Html position={[19.5, 8.1, -27]} style={{ pointerEvents: 'none' }} zIndexRange={[1, 0]}>
        <div ref={lateralLabelRef} className="model-label event-label" aria-hidden="true">
          <span>ORIGIN UNKNOWN</span>
          <span>LATERAL MOVEMENT</span>
        </div>
      </Html>
      <Html position={[15.5, 9.2, -27]} style={{ pointerEvents: 'none' }} zIndexRange={[1, 0]}>
        <div ref={reusedLabelRef} className="model-label event-label" aria-hidden="true">
          <span>AUTH TOKEN REUSED</span>
          <span>NODE 04 → 03 / 05</span>
        </div>
      </Html>
      <Html position={[24.5, 10.1, -40]} style={{ pointerEvents: 'none' }} zIndexRange={[1, 0]}>
        <div ref={exitLabelRef} className="model-label event-label" aria-hidden="true">
          <span>EXFILTRATION</span>
          <span>SIGNAL LOST</span>
        </div>
      </Html>
    </group>
  )
}
