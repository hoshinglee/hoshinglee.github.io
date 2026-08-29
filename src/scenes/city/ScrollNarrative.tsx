import { useLayoutEffect, useMemo, useRef } from 'react'
import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import {
  BufferGeometry,
  Float32BufferAttribute,
  InstancedMesh,
  LineBasicMaterial,
  MathUtils,
  MeshBasicMaterial,
  Object3D,
  PointLight,
  PointsMaterial,
  QuadraticBezierCurve3,
  Vector3,
} from 'three'

import type { SceneQuality } from '../types'
import { cityPalette } from './config'
import type { CityLayout, TowerSpec } from './generateCity'
import {
  getDecisionWeight,
  getStructureWeight,
  type NarrativeProgressRef,
} from './narrative'

interface ScrollNarrativeProps {
  layout: CityLayout
  progress: NarrativeProgressRef
  quality: SceneQuality
}

interface ClusterSpec {
  centre: Vector3
  height: number
  id: string
  node: TowerSpec
  radius: number
  towers: TowerSpec[]
}

interface NarrativeData {
  anomalyGeometry: BufferGeometry
  clusterGeometry: BufferGeometry
  clusters: ClusterSpec[]
  decisionGeometry: BufferGeometry
  graphGeometry: BufferGeometry
  trajectoryGeometry: BufferGeometry
}

function geometryFromPairs(positions: number[]) {
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  return geometry
}

function addSegment(positions: number[], start: Vector3, end: Vector3) {
  positions.push(start.x, start.y, start.z, end.x, end.y, end.z)
}

function setElementOpacity(element: HTMLDivElement | null, opacity: number) {
  if (element) element.style.opacity = String(MathUtils.clamp(opacity, 0, 1))
}

function addPrismOutline(
  positions: number[],
  towers: TowerSpec[],
  topPadding = 0.9,
) {
  const minX = Math.min(...towers.map((tower) => tower.x - tower.width / 2)) - 0.65
  const maxX = Math.max(...towers.map((tower) => tower.x + tower.width / 2)) + 0.65
  const minZ = Math.min(...towers.map((tower) => tower.z - tower.depth / 2)) - 0.65
  const maxZ = Math.max(...towers.map((tower) => tower.z + tower.depth / 2)) + 0.65
  const top = Math.max(...towers.map((tower) => tower.height)) + topPadding
  const cut = Math.min(1.15, (maxX - minX) * 0.14, (maxZ - minZ) * 0.14)
  const footprint = [
    [minX + cut, minZ],
    [maxX - cut, minZ],
    [maxX, minZ + cut],
    [maxX, maxZ - cut],
    [maxX - cut, maxZ],
    [minX + cut, maxZ],
    [minX, maxZ - cut],
    [minX, minZ + cut],
  ]

  for (let index = 0; index < footprint.length; index += 1) {
    const point = footprint[index]
    const next = footprint[(index + 1) % footprint.length]
    if (!point || !next) continue
    addSegment(
      positions,
      new Vector3(point[0], 0.25, point[1]),
      new Vector3(next[0], 0.25, next[1]),
    )
    addSegment(
      positions,
      new Vector3(point[0], top, point[1]),
      new Vector3(next[0], top, next[1]),
    )
    if (index % 2 === 0) {
      addSegment(
        positions,
        new Vector3(point[0], 0.25, point[1]),
        new Vector3(point[0], top, point[1]),
      )
    }
  }
}

function createNarrativeData(layout: CityLayout, quality: SceneQuality): NarrativeData {
  const maxColumn = Math.max(...layout.towers.map((tower) => tower.column))
  const maxRow = Math.max(...layout.towers.map((tower) => tower.row))
  const regionDefinitions: Array<{
    columns: [number, number]
    rows: [number, number]
  }> = [
    { columns: [0.35, 0.66], rows: [0.14, 0.42] },
    { columns: [0.62, 1], rows: [0.32, 0.62] },
    { columns: [0.25, 0.6], rows: [0.56, 0.82] },
    { columns: [0.58, 0.92], rows: [0.72, 1] },
  ]
  const clusterLimit = quality === 'low' ? 1 : quality === 'medium' ? 3 : 4
  const clusters = regionDefinitions
    .slice(0, clusterLimit)
    .map((region, index) => {
      const towers = layout.towers.filter(
        (tower) =>
          tower.column >= region.columns[0] * maxColumn &&
          tower.column <= region.columns[1] * maxColumn &&
          tower.row >= region.rows[0] * maxRow &&
          tower.row <= region.rows[1] * maxRow,
      )
      if (towers.length === 0) return null
      const node = [...towers].sort((a, b) => b.height - a.height)[0]
      if (!node) return null
      const minX = Math.min(...towers.map((tower) => tower.x))
      const maxX = Math.max(...towers.map((tower) => tower.x))
      const minZ = Math.min(...towers.map((tower) => tower.z))
      const maxZ = Math.max(...towers.map((tower) => tower.z))

      return {
        centre: new Vector3((minX + maxX) / 2, 0.35, (minZ + maxZ) / 2),
        height: Math.max(...towers.map((tower) => tower.height)),
        id: String(index + 1).padStart(2, '0'),
        node,
        radius: Math.max(1.4, Math.min(3.4, Math.hypot(maxX - minX, maxZ - minZ) * 0.28)),
        towers,
      }
    })
    .filter((cluster): cluster is ClusterSpec => cluster !== null)

  const clusterPositions: number[] = []
  clusters.forEach((cluster) => addPrismOutline(clusterPositions, cluster.towers))

  const graphPositions: number[] = []
  clusters.forEach((cluster, index) => {
    const next = clusters[index + 1]
    if (!next) return
    addSegment(
      graphPositions,
      new Vector3(cluster.node.x, Math.min(10, cluster.node.height * 0.62), cluster.node.z),
      new Vector3(next.node.x, Math.min(10, next.node.height * 0.62), next.node.z),
    )
  })
  if (clusters[0] && clusters[2]) {
    addSegment(
      graphPositions,
      new Vector3(
        clusters[0].node.x,
        Math.min(10, clusters[0].node.height * 0.62),
        clusters[0].node.z,
      ),
      new Vector3(
        clusters[2].node.x,
        Math.min(10, clusters[2].node.height * 0.62),
        clusters[2].node.z,
      ),
    )
  }

  const trajectoryPositions: number[] = []
  clusters.forEach((cluster, index) => {
    const start = new Vector3(
      cluster.node.x,
      Math.min(9, cluster.node.height * 0.54),
      cluster.node.z,
    )
    const direction = index % 2 === 0 ? 1 : -1
    const control = start.clone().add(new Vector3(direction * 2.8, 2.1, -4.2))
    const end = start.clone().add(new Vector3(direction * 4.3, 1.1, -9.4))
    const points = new QuadraticBezierCurve3(start, control, end).getPoints(12)
    for (let pointIndex = 0; pointIndex < points.length - 1; pointIndex += 1) {
      const point = points[pointIndex]
      const next = points[pointIndex + 1]
      if (point && next) addSegment(trajectoryPositions, point, next)
    }
  })

  const anomalyPositions: number[] = []
  layout.ghosts.slice(0, quality === 'low' ? 1 : 2).forEach((tower) => {
    addPrismOutline(anomalyPositions, [tower], 1.35)
  })

  const decisionPositions: number[] = []
  clusters.slice(0, quality === 'low' ? 1 : 3).forEach((cluster) => {
    const base = new Vector3(cluster.node.x, 0.3, cluster.node.z)
    const signalHeight = Math.min(10.5, cluster.node.height * 0.62 + 1.8)
    addSegment(
      decisionPositions,
      base,
      new Vector3(cluster.node.x, signalHeight, cluster.node.z),
    )
  })

  return {
    anomalyGeometry: geometryFromPairs(anomalyPositions),
    clusterGeometry: geometryFromPairs(clusterPositions),
    clusters,
    decisionGeometry: geometryFromPairs(decisionPositions),
    graphGeometry: geometryFromPairs(graphPositions),
    trajectoryGeometry: geometryFromPairs(trajectoryPositions),
  }
}

export function ScrollNarrative({ layout, progress, quality }: ScrollNarrativeProps) {
  const data = useMemo(() => createNarrativeData(layout, quality), [layout, quality])
  const detailed = quality !== 'low'
  const clusterMaterialRef = useRef<LineBasicMaterial>(null)
  const graphMaterialRef = useRef<LineBasicMaterial>(null)
  const trajectoryMaterialRef = useRef<LineBasicMaterial>(null)
  const anomalyMaterialRef = useRef<LineBasicMaterial>(null)
  const confidenceMaterialRef = useRef<MeshBasicMaterial>(null)
  const confidenceMeshRef = useRef<InstancedMesh>(null)
  const decisionLineMaterialRef = useRef<LineBasicMaterial>(null)
  const decisionPointsMaterialRef = useRef<PointsMaterial>(null)
  const focalLightARef = useRef<PointLight>(null)
  const focalLightBRef = useRef<PointLight>(null)
  const structureLabelRef = useRef<HTMLDivElement>(null)
  const unresolvedLabelRef = useRef<HTMLDivElement>(null)
  const decisionLabelRef = useRef<HTMLDivElement>(null)
  const decisionPoints = useMemo(
    () =>
      new Float32Array(
        data.clusters.slice(0, 3).flatMap((cluster) => [
          cluster.node.x,
          Math.min(10.5, cluster.node.height * 0.62 + 1.8),
          cluster.node.z,
        ]),
      ),
    [data.clusters],
  )

  useLayoutEffect(() => {
    if (!confidenceMeshRef.current) return
    const dummy = new Object3D()
    data.clusters.forEach((cluster, index) => {
      dummy.position.set(cluster.node.x, cluster.node.height + 1.05, cluster.node.z)
      dummy.rotation.set(0.12, 0.08, 0)
      dummy.scale.setScalar(cluster.radius * (index % 2 === 0 ? 0.58 : 0.48))
      dummy.updateMatrix()
      confidenceMeshRef.current?.setMatrixAt(index, dummy.matrix)
    })
    confidenceMeshRef.current.instanceMatrix.needsUpdate = true
  }, [data.clusters])

  useFrame(() => {
    const structure = getStructureWeight(progress.current)
    const decision = getDecisionWeight(progress.current)
    if (clusterMaterialRef.current) {
      clusterMaterialRef.current.opacity = structure * (0.48 + decision * 0.18)
    }
    if (graphMaterialRef.current) {
      graphMaterialRef.current.opacity = structure * (0.32 + decision * 0.2)
    }
    if (trajectoryMaterialRef.current) {
      trajectoryMaterialRef.current.opacity = structure * (0.42 + decision * 0.4)
    }
    if (anomalyMaterialRef.current) {
      anomalyMaterialRef.current.opacity = structure * (0.48 - decision * 0.14)
    }
    if (confidenceMaterialRef.current) {
      confidenceMaterialRef.current.opacity = structure * (0.3 + decision * 0.16)
    }
    if (decisionLineMaterialRef.current) {
      decisionLineMaterialRef.current.opacity = decision * 0.72
    }
    if (decisionPointsMaterialRef.current) {
      decisionPointsMaterialRef.current.opacity = decision * 0.92
      decisionPointsMaterialRef.current.size = 0.12 + decision * 0.08
    }
    if (focalLightARef.current) focalLightARef.current.intensity = structure * 0.72 + decision * 0.24
    if (focalLightBRef.current) focalLightBRef.current.intensity = structure * 0.45 + decision * 0.2

    setElementOpacity(structureLabelRef.current, structure * (1 - decision * 0.16))
    setElementOpacity(unresolvedLabelRef.current, structure * (0.78 - decision * 0.2))
    setElementOpacity(decisionLabelRef.current, decision)
  })

  const first = data.clusters[0]
  const second = data.clusters[1]
  const third = data.clusters[2]

  return (
    <group>
      <lineSegments geometry={data.clusterGeometry}>
        <lineBasicMaterial
          ref={clusterMaterialRef}
          color={cityPalette.cool}
          depthTest={false}
          depthWrite={false}
          opacity={0}
          toneMapped={false}
          transparent
        />
      </lineSegments>
      {detailed ? (
        <lineSegments geometry={data.graphGeometry}>
          <lineBasicMaterial
            ref={graphMaterialRef}
            color={cityPalette.coolDim}
            depthTest={false}
            depthWrite={false}
            opacity={0}
            toneMapped={false}
            transparent
          />
        </lineSegments>
      ) : null}
      <lineSegments geometry={data.trajectoryGeometry}>
        <lineBasicMaterial
          ref={trajectoryMaterialRef}
          color={cityPalette.warm}
          depthTest={false}
          depthWrite={false}
          opacity={0}
          toneMapped={false}
          transparent
        />
      </lineSegments>
      <lineSegments geometry={data.anomalyGeometry}>
        <lineBasicMaterial
          ref={anomalyMaterialRef}
          color="#caa26f"
          depthTest={false}
          depthWrite={false}
          opacity={0}
          toneMapped={false}
          transparent
        />
      </lineSegments>
      {detailed ? (
        <instancedMesh
          ref={confidenceMeshRef}
          args={[undefined, undefined, data.clusters.length]}
        >
          <torusGeometry args={[1, 0.025, 4, 42]} />
          <meshBasicMaterial
            ref={confidenceMaterialRef}
            color={cityPalette.cool}
            depthTest={false}
            depthWrite={false}
            opacity={0}
            toneMapped={false}
            transparent
          />
        </instancedMesh>
      ) : null}
      <lineSegments geometry={data.decisionGeometry}>
        <lineBasicMaterial
          ref={decisionLineMaterialRef}
          color="#b8eee5"
          depthTest={false}
          depthWrite={false}
          opacity={0}
          toneMapped={false}
          transparent
        />
      </lineSegments>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[decisionPoints, 3]} />
        </bufferGeometry>
        <pointsMaterial
          ref={decisionPointsMaterialRef}
          color="#d9fff7"
          depthTest={false}
          depthWrite={false}
          opacity={0}
          size={0.12}
          sizeAttenuation
          toneMapped={false}
          transparent
        />
      </points>

      {first && detailed ? (
        <pointLight
          ref={focalLightARef}
          color={cityPalette.cool}
          decay={2}
          distance={23}
          intensity={0}
          position={[first.centre.x, first.height * 0.62, first.centre.z + 2]}
        />
      ) : null}
      {second && detailed ? (
        <pointLight
          ref={focalLightBRef}
          color={cityPalette.warm}
          decay={2}
          distance={19}
          intensity={0}
          position={[second.centre.x, second.height * 0.58, second.centre.z + 1]}
        />
      ) : null}

      {first && detailed ? (
        <Html
          position={[12, 13.5, -20]}
          style={{ pointerEvents: 'none' }}
          zIndexRange={[1, 0]}
        >
          <div ref={structureLabelRef} className="model-label" aria-hidden="true">
            <span>CLUSTER {first.id}</span>
            <span>P 0.76</span>
          </div>
        </Html>
      ) : null}
      {third && detailed ? (
        <Html
          position={[21, 8.5, -34]}
          style={{ pointerEvents: 'none' }}
          zIndexRange={[1, 0]}
        >
          <div ref={unresolvedLabelRef} className="model-label model-label-muted" aria-hidden="true">
            <span>UNRESOLVED</span>
            <span>P 0.41</span>
          </div>
        </Html>
      ) : null}
      {second && detailed ? (
        <Html
          position={[19, 12, -27]}
          style={{ pointerEvents: 'none' }}
          zIndexRange={[1, 0]}
        >
          <div ref={decisionLabelRef} className="model-label model-label-decision" aria-hidden="true">
            <span>PRIORITY {second.id}</span>
            <span>SIGNAL STABLE</span>
          </div>
        </Html>
      ) : null}
    </group>
  )
}
