import { useLayoutEffect, useRef } from 'react'
import { InstancedMesh, Object3D, StaticDrawUsage } from 'three'

import { cityPalette } from './config'

const streetLines = [-6.5, -0.1, 6.2, 12.7, 19.2, 25.5]

export function Infrastructure() {
  const streetRef = useRef<InstancedMesh>(null)

  useLayoutEffect(() => {
    if (!streetRef.current) return

    const dummy = new Object3D()
    streetLines.forEach((x, index) => {
      dummy.position.set(x, 0.025, -28)
      dummy.scale.set(index % 3 === 0 ? 0.085 : 0.045, 0.025, 65)
      dummy.updateMatrix()
      streetRef.current?.setMatrixAt(index, dummy.matrix)
    })
    streetRef.current.instanceMatrix.setUsage(StaticDrawUsage)
    streetRef.current.instanceMatrix.needsUpdate = true
  }, [])

  return (
    <instancedMesh ref={streetRef} args={[undefined, undefined, streetLines.length]}>
      <boxGeometry />
      <meshBasicMaterial
        color={cityPalette.coolDim}
        depthWrite={false}
        opacity={0.24}
        toneMapped={false}
        transparent
      />
    </instancedMesh>
  )
}
