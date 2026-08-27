import { useLayoutEffect, useRef } from 'react'
import { InstancedMesh, Object3D, StaticDrawUsage } from 'three'

import { cityPalette } from './config'

const masses = [
  { position: [12.2, 4.2, -24.5], scale: [7.8, 8.4, 4.4] },
  { position: [12.8, 9.1, -24.2], scale: [5.6, 2.4, 3.6] },
  { position: [10.5, 12.7, -24.8], scale: [2.3, 8.2, 2.5] },
  { position: [15.2, 12.2, -24.1], scale: [1.9, 7.1, 2.3] },
  { position: [2.4, 3.2, -37.5], scale: [8.6, 6.4, 5.5] },
  { position: [3.2, 7.1, -37], scale: [6.8, 2, 4.4] },
] as const

export function Megastructures() {
  const massRef = useRef<InstancedMesh>(null)

  useLayoutEffect(() => {
    if (!massRef.current) return

    const dummy = new Object3D()
    masses.forEach((mass, index) => {
      dummy.position.set(mass.position[0], mass.position[1], mass.position[2])
      dummy.scale.set(mass.scale[0], mass.scale[1], mass.scale[2])
      dummy.updateMatrix()
      massRef.current?.setMatrixAt(index, dummy.matrix)
    })
    massRef.current.instanceMatrix.setUsage(StaticDrawUsage)
    massRef.current.instanceMatrix.needsUpdate = true
  }, [])

  return (
    <group>
      <instancedMesh ref={massRef} args={[undefined, undefined, masses.length]}>
        <boxGeometry />
        <meshStandardMaterial
          color={cityPalette.towerDark}
          metalness={0.62}
          roughness={0.76}
        />
      </instancedMesh>

      <mesh position={[12.2, 10.6, -22.25]} scale={[6.6, 0.12, 0.12]}>
        <boxGeometry />
        <meshBasicMaterial color={cityPalette.coolDim} transparent opacity={0.5} toneMapped={false} />
      </mesh>
      <mesh position={[2.4, 7.15, -34.7]} scale={[6.2, 0.11, 0.1]}>
        <boxGeometry />
        <meshBasicMaterial color={cityPalette.warm} transparent opacity={0.34} toneMapped={false} />
      </mesh>
    </group>
  )
}
