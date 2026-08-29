import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  Color,
  InstancedMesh,
  type MeshBasicMaterial,
  Object3D,
  StaticDrawUsage,
} from 'three'

import type { CityLayout, TowerSpec } from './generateCity'
import { cityPalette } from './config'
import {
  getDecisionWeight,
  getStructureWeight,
  type NarrativeProgressRef,
} from './narrative'

interface InstancedCityProps {
  layout: CityLayout
  narrativeProgress: NarrativeProgressRef
}

interface LightBandSpec {
  tower: TowerSpec
  y: number
  side: boolean
  warm: boolean
}

function setStaticMatrices(
  mesh: InstancedMesh | null,
  items: TowerSpec[],
  apply: (dummy: Object3D, item: TowerSpec, index: number) => void,
) {
  if (!mesh) return

  const dummy = new Object3D()
  items.forEach((item, index) => {
    apply(dummy, item, index)
    dummy.updateMatrix()
    mesh.setMatrixAt(index, dummy.matrix)
  })
  mesh.instanceMatrix.setUsage(StaticDrawUsage)
  mesh.instanceMatrix.needsUpdate = true
}

export function InstancedCity({ layout, narrativeProgress }: InstancedCityProps) {
  const bodiesRef = useRef<InstancedMesh>(null)
  const tiersRef = useRef<InstancedMesh>(null)
  const crownsRef = useRef<InstancedMesh>(null)
  const bridgesRef = useRef<InstancedMesh>(null)
  const lightsRef = useRef<InstancedMesh>(null)
  const ghostsRef = useRef<InstancedMesh>(null)
  const ghostMaterialRef = useRef<MeshBasicMaterial>(null)
  const platformsRef = useRef<InstancedMesh>(null)
  const spinesRef = useRef<InstancedMesh>(null)
  const tiers = useMemo(() => layout.towers.filter((tower) => tower.tierHeight > 0), [layout])
  const crowns = useMemo(() => layout.towers.filter((tower) => tower.crownHeight > 0), [layout])
  const platforms = useMemo(
    () => layout.towers.filter((tower) => tower.height > 8 && tower.id % 4 === 0),
    [layout],
  )
  const spines = useMemo(
    () => layout.towers.filter((tower) => tower.height > 7 && tower.id % 3 !== 0),
    [layout],
  )
  const lightBands = useMemo<LightBandSpec[]>(
    () =>
      layout.towers.flatMap((tower) =>
        Array.from({ length: tower.lightBands }, (_, index) => ({
          tower,
          y: Math.min(tower.height - 0.5, tower.height * tower.lightOffset + index * 0.48),
          side: (tower.id + index) % 3 === 0,
          warm: (tower.id + index) % 11 === 0,
        })),
      ),
    [layout],
  )

  useLayoutEffect(() => {
    setStaticMatrices(bodiesRef.current, layout.towers, (dummy, tower) => {
      dummy.position.set(tower.x, tower.height / 2, tower.z)
      dummy.rotation.set(0, tower.yaw, 0)
      dummy.scale.set(tower.width, tower.height, tower.depth)
    })

    const bodyMesh = bodiesRef.current
    if (bodyMesh) {
      layout.towers.forEach((tower, index) => {
        const color = new Color(cityPalette.tower)
        color.offsetHSL(0, tower.tone * 0.035, (tower.tone - 0.5) * 0.055)
        bodyMesh.setColorAt(index, color)
      })
      if (bodyMesh.instanceColor) bodyMesh.instanceColor.needsUpdate = true
    }

    setStaticMatrices(tiersRef.current, tiers, (dummy, tower) => {
      dummy.position.set(tower.x, tower.height - tower.tierHeight * 0.42, tower.z)
      dummy.rotation.set(0, tower.yaw + (tower.id % 2 === 0 ? 0.02 : -0.02), 0)
      dummy.scale.set(
        tower.width * tower.tierScale,
        tower.tierHeight,
        tower.depth * (tower.tierScale * 0.92),
      )
    })

    setStaticMatrices(crownsRef.current, crowns, (dummy, tower) => {
      dummy.position.set(
        tower.x + tower.width * 0.16,
        tower.height + tower.crownHeight / 2,
        tower.z - tower.depth * 0.08,
      )
      dummy.rotation.set(0, tower.yaw, 0)
      dummy.scale.set(Math.max(0.08, tower.width * 0.08), tower.crownHeight, 0.09)
    })

    setStaticMatrices(platformsRef.current, platforms, (dummy, tower) => {
      const level = tower.id % 2 === 0 ? 0.34 : 0.62
      dummy.position.set(tower.x, tower.height * level, tower.z)
      dummy.rotation.set(0, tower.yaw, 0)
      dummy.scale.set(tower.width * 1.16, 0.18, tower.depth * 1.14)
    })

    setStaticMatrices(spinesRef.current, spines, (dummy, tower) => {
      dummy.position.set(
        tower.x + tower.width * 0.22,
        tower.height * 0.53,
        tower.z + tower.depth / 2 + 0.035,
      )
      dummy.rotation.set(0, tower.yaw, 0)
      dummy.scale.set(Math.max(0.08, tower.width * 0.07), tower.height * 0.78, 0.045)
    })

    const bridgeMesh = bridgesRef.current
    if (bridgeMesh) {
      const dummy = new Object3D()
      layout.bridges.forEach((bridge, index) => {
        dummy.position.set(bridge.x, bridge.y, bridge.z)
        dummy.rotation.set(0, bridge.yaw, 0)
        dummy.scale.set(bridge.length, 0.16, 0.32)
        dummy.updateMatrix()
        bridgeMesh.setMatrixAt(index, dummy.matrix)
      })
      bridgeMesh.instanceMatrix.setUsage(StaticDrawUsage)
      bridgeMesh.instanceMatrix.needsUpdate = true
    }

    const lightMesh = lightsRef.current
    if (lightMesh) {
      const dummy = new Object3D()
      lightBands.forEach((band, index) => {
        const { tower } = band
        if (band.side) {
          dummy.position.set(tower.x + tower.width / 2 + 0.025, band.y, tower.z)
          dummy.rotation.set(0, Math.PI / 2, 0)
          dummy.scale.set(tower.depth * 0.62, 0.14, 0.045)
        } else {
          dummy.position.set(tower.x, band.y, tower.z + tower.depth / 2 + 0.025)
          dummy.rotation.set(0, 0, 0)
          dummy.scale.set(tower.width * 0.66, 0.14, 0.045)
        }
        dummy.updateMatrix()
        lightMesh.setMatrixAt(index, dummy.matrix)
        lightMesh.setColorAt(
          index,
          new Color(band.warm ? cityPalette.warm : cityPalette.coolDim),
        )
      })
      lightMesh.instanceMatrix.setUsage(StaticDrawUsage)
      lightMesh.instanceMatrix.needsUpdate = true
      if (lightMesh.instanceColor) lightMesh.instanceColor.needsUpdate = true
    }

    setStaticMatrices(ghostsRef.current, layout.ghosts, (dummy, tower, index) => {
      const direction = index % 2 === 0 ? 1 : -1
      dummy.position.set(
        tower.x + direction * (0.34 + (tower.id % 3) * 0.11),
        tower.height / 2 + 0.12,
        tower.z + 0.22 + (tower.id % 2) * 0.18,
      )
      dummy.rotation.set(0, tower.yaw + direction * 0.025, 0)
      dummy.scale.set(tower.width * 1.025, tower.height * 1.012, tower.depth * 1.025)
    })
  }, [crowns, layout, lightBands, platforms, spines, tiers])

  useFrame(() => {
    if (!ghostMaterialRef.current) return
    const structure = getStructureWeight(narrativeProgress.current)
    const decision = getDecisionWeight(narrativeProgress.current)
    ghostMaterialRef.current.opacity = 0.2 - structure * 0.075 - decision * 0.025
  })

  return (
    <group>
      <instancedMesh ref={bodiesRef} args={[undefined, undefined, layout.towers.length]}>
        <boxGeometry />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#10262c"
          emissiveIntensity={0.38}
          metalness={0.52}
          roughness={0.82}
          vertexColors
        />
      </instancedMesh>

      <instancedMesh ref={tiersRef} args={[undefined, undefined, tiers.length]}>
        <boxGeometry />
        <meshStandardMaterial color={cityPalette.towerSecondary} metalness={0.48} roughness={0.78} />
      </instancedMesh>

      <instancedMesh ref={crownsRef} args={[undefined, undefined, crowns.length]}>
        <boxGeometry />
        <meshBasicMaterial color={cityPalette.coolDim} transparent opacity={0.62} />
      </instancedMesh>

      <instancedMesh ref={platformsRef} args={[undefined, undefined, platforms.length]}>
        <boxGeometry />
        <meshStandardMaterial
          color={cityPalette.towerSecondary}
          emissive="#10262c"
          emissiveIntensity={0.2}
          metalness={0.68}
          roughness={0.58}
        />
      </instancedMesh>

      <instancedMesh ref={spinesRef} args={[undefined, undefined, spines.length]}>
        <boxGeometry />
        <meshBasicMaterial
          color={cityPalette.coolDim}
          depthWrite={false}
          opacity={0.42}
          toneMapped={false}
          transparent
        />
      </instancedMesh>

      <instancedMesh ref={bridgesRef} args={[undefined, undefined, layout.bridges.length]}>
        <boxGeometry />
        <meshStandardMaterial
          color={cityPalette.towerSecondary}
          emissive={cityPalette.coolDim}
          emissiveIntensity={0.08}
          metalness={0.65}
          roughness={0.6}
        />
      </instancedMesh>

      <instancedMesh ref={lightsRef} args={[undefined, undefined, lightBands.length]}>
        <boxGeometry />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.78}
          toneMapped={false}
          vertexColors
        />
      </instancedMesh>

      <instancedMesh ref={ghostsRef} args={[undefined, undefined, layout.ghosts.length]}>
        <boxGeometry />
        <meshBasicMaterial
          ref={ghostMaterialRef}
          color={cityPalette.cool}
          depthWrite={false}
          opacity={0.2}
          transparent
          wireframe
        />
      </instancedMesh>
    </group>
  )
}
