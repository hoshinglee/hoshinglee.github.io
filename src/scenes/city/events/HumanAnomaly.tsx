import { useMemo, useRef } from 'react'
import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import {
  BufferGeometry,
  CatmullRomCurve3,
  Float32BufferAttribute,
  Group,
  LineBasicMaterial,
  MathUtils,
  MeshBasicMaterial,
  Vector3,
} from 'three'

import { cityPalette } from '../config'
import type { MicroEventFrameRef } from './types'

interface HumanAnomalyProps {
  frameRef: MicroEventFrameRef
}

const routeStart = new Vector3(8, 0.45, -12)
const pausePoint = new Vector3(10.5, 0.45, -23)
const routeEnd = new Vector3(19, 0.45, -30)

function lineFromPoints(points: Vector3[]) {
  const positions: number[] = []
  for (let index = 0; index < points.length - 1; index += 1) {
    const point = points[index]
    const next = points[index + 1]
    if (point && next) positions.push(...point.toArray(), ...next.toArray())
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  return geometry
}

export function HumanAnomaly({ frameRef }: HumanAnomalyProps) {
  const entityRef = useRef<Group>(null)
  const bodyMaterialRef = useRef<MeshBasicMaterial>(null)
  const headMaterialRef = useRef<MeshBasicMaterial>(null)
  const routeOneMaterialRef = useRef<LineBasicMaterial>(null)
  const routeTwoMaterialRef = useRef<LineBasicMaterial>(null)
  const routeThreeMaterialRef = useRef<LineBasicMaterial>(null)
  const confidenceLabelRef = useRef<HTMLDivElement>(null)
  const confidenceValueRef = useRef<HTMLSpanElement>(null)
  const outlierLabelRef = useRef<HTMLDivElement>(null)
  const expectedCurve = useMemo(
    () =>
      new CatmullRomCurve3([
        routeStart,
        new Vector3(12.5, 0.45, -18),
        new Vector3(16, 0.45, -24),
        routeEnd,
      ]),
    [],
  )
  const revisionCurve = useMemo(
    () =>
      new CatmullRomCurve3([
        routeStart,
        new Vector3(12.2, 0.45, -17),
        pausePoint,
        new Vector3(15.4, 0.45, -24),
        routeEnd,
      ]),
    [],
  )
  const revisedAgainCurve = useMemo(
    () =>
      new CatmullRomCurve3([
        pausePoint,
        new Vector3(9.2, 0.45, -25.5),
        new Vector3(14.8, 0.45, -22.5),
        new Vector3(16.5, 0.45, -27),
        routeEnd,
      ]),
    [],
  )
  const actualCurve = useMemo(
    () =>
      new CatmullRomCurve3([
        routeStart,
        new Vector3(12.2, 0.45, -17),
        pausePoint,
        new Vector3(9.3, 0.45, -25.2),
        new Vector3(15, 0.45, -22.7),
        routeEnd,
      ]),
    [],
  )
  const routeOneGeometry = useMemo(
    () => lineFromPoints(expectedCurve.getPoints(18)),
    [expectedCurve],
  )
  const routeTwoGeometry = useMemo(
    () => lineFromPoints(revisionCurve.getPoints(18)),
    [revisionCurve],
  )
  const routeThreeGeometry = useMemo(
    () => lineFromPoints(revisedAgainCurve.getPoints(18)),
    [revisedAgainCurve],
  )
  const entityPosition = useMemo(() => new Vector3(), [])

  useFrame(() => {
    const frame = frameRef.current
    const active = frame.active && frame.family === 'human'
    entityPosition.copy(routeStart)
    let entityOpacity = 0
    let confidence = 0.74
    let routeOneOpacity = 0
    let routeTwoOpacity = 0
    let routeThreeOpacity = 0
    let outlierOpacity = 0

    if (active) {
      const progress = frame.phaseProgress
      entityOpacity = frame.phase === 'fade' ? 0.72 * (1 - progress) : 0.72
      if (frame.phase === 'route') {
        actualCurve.getPoint(progress * 0.22, entityPosition)
        routeOneOpacity = 0.22
        confidence = MathUtils.lerp(0.74, 0.68, progress)
      } else if (frame.phase === 'revision-one') {
        actualCurve.getPoint(0.22 + progress * 0.2, entityPosition)
        routeOneOpacity = 0.18 * (1 - progress)
        routeTwoOpacity = 0.24 * progress
        confidence = MathUtils.lerp(0.68, 0.46, progress)
      } else if (frame.phase === 'pause') {
        entityPosition.copy(pausePoint)
        routeTwoOpacity = 0.2
        confidence = MathUtils.lerp(0.46, 0.32, progress)
      } else if (frame.phase === 'revision-two') {
        actualCurve.getPoint(0.42 + progress * 0.38, entityPosition)
        routeTwoOpacity = 0.16 * (1 - progress)
        routeThreeOpacity = 0.26 * progress
        confidence = MathUtils.lerp(0.32, 0.17, progress)
      } else if (frame.phase === 'outlier') {
        actualCurve.getPoint(0.8 + progress * 0.2, entityPosition)
        routeThreeOpacity = 0.22
        confidence = MathUtils.lerp(0.17, 0.09, progress)
        outlierOpacity = Math.sin(progress * Math.PI) * 0.76
      } else if (frame.phase === 'fade') {
        entityPosition.copy(routeEnd)
        routeThreeOpacity = 0.16 * (1 - progress)
        confidence = 0.09
      }
    }

    if (entityRef.current) {
      entityRef.current.position.copy(entityPosition)
      entityRef.current.visible = entityOpacity > 0
    }
    if (bodyMaterialRef.current) bodyMaterialRef.current.opacity = entityOpacity
    if (headMaterialRef.current) headMaterialRef.current.opacity = entityOpacity * 0.92
    if (routeOneMaterialRef.current) routeOneMaterialRef.current.opacity = routeOneOpacity
    if (routeTwoMaterialRef.current) routeTwoMaterialRef.current.opacity = routeTwoOpacity
    if (routeThreeMaterialRef.current) routeThreeMaterialRef.current.opacity = routeThreeOpacity
    if (confidenceLabelRef.current) {
      confidenceLabelRef.current.style.opacity = String(active ? Math.min(0.7, entityOpacity) : 0)
    }
    if (confidenceValueRef.current) {
      confidenceValueRef.current.textContent = `CONFIDENCE ${confidence.toFixed(2)}`
    }
    if (outlierLabelRef.current) outlierLabelRef.current.style.opacity = String(outlierOpacity)
  })

  return (
    <group>
      <lineSegments geometry={routeOneGeometry}>
        <lineBasicMaterial
          ref={routeOneMaterialRef}
          color={cityPalette.coolDim}
          depthTest={false}
          depthWrite={false}
          opacity={0}
          toneMapped={false}
          transparent
        />
      </lineSegments>
      <lineSegments geometry={routeTwoGeometry}>
        <lineBasicMaterial
          ref={routeTwoMaterialRef}
          color={cityPalette.cool}
          depthTest={false}
          depthWrite={false}
          opacity={0}
          toneMapped={false}
          transparent
        />
      </lineSegments>
      <lineSegments geometry={routeThreeGeometry}>
        <lineBasicMaterial
          ref={routeThreeMaterialRef}
          color={cityPalette.warm}
          depthTest={false}
          depthWrite={false}
          opacity={0}
          toneMapped={false}
          transparent
        />
      </lineSegments>

      <group ref={entityRef} visible={false}>
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[0.035, 0.05, 0.26, 5]} />
          <meshBasicMaterial
            ref={bodyMaterialRef}
            color="#e5bd87"
            depthTest={false}
            depthWrite={false}
            opacity={0}
            toneMapped={false}
            transparent
          />
        </mesh>
        <mesh position={[0, 0.38, 0]}>
          <sphereGeometry args={[0.065, 6, 4]} />
          <meshBasicMaterial
            ref={headMaterialRef}
            color="#dffaf4"
            depthTest={false}
            depthWrite={false}
            opacity={0}
            toneMapped={false}
            transparent
          />
        </mesh>
      </group>

      <Html position={[13.2, 2.5, -22]} style={{ pointerEvents: 'none' }} zIndexRange={[1, 0]}>
        <div ref={confidenceLabelRef} className="model-label event-label-cool" aria-hidden="true">
          <span>ENTITY 01 / ROUTE REVISION</span>
          <span ref={confidenceValueRef}>CONFIDENCE 0.74</span>
        </div>
      </Html>
      <Html position={[16.2, 3.2, -27]} style={{ pointerEvents: 'none' }} zIndexRange={[1, 0]}>
        <div ref={outlierLabelRef} className="model-label event-label" aria-hidden="true">
          <span>OUTLIER</span>
          <span>PAUSE / 02.2 S</span>
        </div>
      </Html>
    </group>
  )
}
