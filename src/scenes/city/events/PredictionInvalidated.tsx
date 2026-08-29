import { useMemo, useRef } from 'react'
import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import {
  BufferAttribute,
  BufferGeometry,
  Float32BufferAttribute,
  LineBasicMaterial,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  Points,
  PointsMaterial,
  QuadraticBezierCurve3,
  Vector3,
} from 'three'

import { cityPalette } from '../config'
import type { MicroEventFrameRef } from './types'

interface PredictionInvalidatedProps {
  frameRef: MicroEventFrameRef
}

const start = new Vector3(9, 2.3, -13)
const predictedControl = new Vector3(15, 7.8, -21)
const predictedEnd = new Vector3(20.5, 6.3, -32)
const deviationStart = new Vector3(14.3, 5.4, -21)
const actualControl = new Vector3(17.5, 2.8, -25)
const actualEnd = new Vector3(24, 4.1, -31)
const actualExit = new Vector3(27.5, 4.8, -39)

function curveSegments(curve: QuadraticBezierCurve3) {
  const points = curve.getPoints(18)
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

export function PredictionInvalidated({ frameRef }: PredictionInvalidatedProps) {
  const actualRef = useRef<Points>(null)
  const actualMaterialRef = useRef<PointsMaterial>(null)
  const predictionMaterialRef = useRef<LineBasicMaterial>(null)
  const envelopeRef = useRef<Mesh>(null)
  const envelopeMaterialRef = useRef<MeshBasicMaterial>(null)
  const confidenceLabelRef = useRef<HTMLDivElement>(null)
  const confidenceValueRef = useRef<HTMLSpanElement>(null)
  const invalidLabelRef = useRef<HTMLDivElement>(null)
  const predictedCurve = useMemo(
    () => new QuadraticBezierCurve3(start, predictedControl, predictedEnd),
    [],
  )
  const actualCurve = useMemo(
    () => new QuadraticBezierCurve3(deviationStart, actualControl, actualEnd),
    [],
  )
  const predictionGeometry = useMemo(() => curveSegments(predictedCurve), [predictedCurve])
  const actualPositions = useMemo(() => new Float32Array(3), [])
  const actualPosition = useMemo(() => new Vector3(), [])
  const envelopePosition = useMemo(
    () => predictedCurve.getPoint(0.76, new Vector3()),
    [predictedCurve],
  )

  useFrame(() => {
    const frame = frameRef.current
    const active = frame.active && frame.family === 'prediction'
    actualPosition.copy(start)
    let actualOpacity = 0
    let predictionOpacity = 0
    let envelopeOpacity = 0
    let confidence = 0.86
    let invalidOpacity = 0

    if (active) {
      const progress = frame.phaseProgress
      actualOpacity = frame.phase === 'fade' ? 0.8 * (1 - progress) : 0.8
      if (frame.phase === 'tracking') {
        predictedCurve.getPoint(progress * 0.42, actualPosition)
        predictionOpacity = 0.22 * MathUtils.smoothstep(progress, 0, 0.22)
        envelopeOpacity = 0.12
        confidence = MathUtils.lerp(0.86, 0.78, progress)
      } else if (frame.phase === 'diverge') {
        actualCurve.getPoint(progress, actualPosition)
        predictionOpacity = 0.24
        envelopeOpacity = 0.18
        confidence = MathUtils.lerp(0.78, 0.46, progress)
      } else if (frame.phase === 'confidence') {
        actualPosition.copy(actualEnd)
        predictionOpacity = 0.22
        envelopeOpacity = 0.14 + progress * 0.08
        confidence = MathUtils.lerp(0.46, 0.18, progress)
      } else if (frame.phase === 'invalidate') {
        actualPosition.lerpVectors(actualEnd, actualExit, progress)
        predictionOpacity = 0.22 * (1 - MathUtils.smoothstep(progress, 0.18, 0.92))
        envelopeOpacity = 0.18 * (1 - progress)
        confidence = MathUtils.lerp(0.18, 0.05, progress)
        invalidOpacity = Math.sin(progress * Math.PI) * 0.82
      } else if (frame.phase === 'fade') {
        actualPosition.copy(actualExit)
        confidence = 0.05
      }
    }

    const actualAttribute = actualRef.current?.geometry.attributes.position as
      | BufferAttribute
      | undefined
    if (actualAttribute) {
      actualPosition.toArray(actualAttribute.array as Float32Array)
      actualAttribute.needsUpdate = true
    }
    if (actualMaterialRef.current) actualMaterialRef.current.opacity = actualOpacity
    if (predictionMaterialRef.current) predictionMaterialRef.current.opacity = predictionOpacity
    if (envelopeRef.current) {
      envelopeRef.current.position.copy(envelopePosition)
      envelopeRef.current.scale.setScalar(0.72 + (1 - confidence) * 0.8)
    }
    if (envelopeMaterialRef.current) envelopeMaterialRef.current.opacity = envelopeOpacity
    if (confidenceLabelRef.current) {
      confidenceLabelRef.current.style.opacity = String(active ? Math.min(0.78, actualOpacity) : 0)
    }
    if (confidenceValueRef.current) {
      confidenceValueRef.current.textContent = `CONFIDENCE ${confidence.toFixed(2)}`
    }
    if (invalidLabelRef.current) {
      invalidLabelRef.current.style.opacity = String(invalidOpacity)
    }
  })

  return (
    <group>
      <lineSegments geometry={predictionGeometry}>
        <lineBasicMaterial
          ref={predictionMaterialRef}
          color={cityPalette.cool}
          depthTest={false}
          depthWrite={false}
          opacity={0}
          toneMapped={false}
          transparent
        />
      </lineSegments>
      <mesh ref={envelopeRef} rotation={[0.1, 0.06, 0]}>
        <torusGeometry args={[1, 0.026, 4, 38]} />
        <meshBasicMaterial
          ref={envelopeMaterialRef}
          color={cityPalette.cool}
          depthTest={false}
          depthWrite={false}
          opacity={0}
          toneMapped={false}
          transparent
        />
      </mesh>
      <points ref={actualRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[actualPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          ref={actualMaterialRef}
          color="#e0b47c"
          depthTest={false}
          depthWrite={false}
          opacity={0}
          size={0.16}
          sizeAttenuation
          toneMapped={false}
          transparent
        />
      </points>
      <Html position={[20.5, 8.3, -30]} style={{ pointerEvents: 'none' }} zIndexRange={[1, 0]}>
        <div ref={confidenceLabelRef} className="model-label event-label-cool" aria-hidden="true">
          <span>PROJECTED ENTITY 07</span>
          <span ref={confidenceValueRef}>CONFIDENCE 0.86</span>
        </div>
      </Html>
      <Html position={[18.2, 10.1, -26]} style={{ pointerEvents: 'none' }} zIndexRange={[1, 0]}>
        <div ref={invalidLabelRef} className="model-label event-label" aria-hidden="true">
          <span>PREDICTION INVALIDATED</span>
          <span>MODEL / OBSERVATION DIVERGED</span>
        </div>
      </Html>
    </group>
  )
}
