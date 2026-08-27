import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils, Vector3 } from 'three'

interface CameraRigProps {
  reducedMotion: boolean
}

export function CameraRig({ reducedMotion }: CameraRigProps) {
  const target = useRef(new Vector3(6.5, 6.4, -21))

  useFrame(({ camera, pointer }, delta) => {
    const parallaxX = reducedMotion ? 0 : pointer.x * 0.55
    const parallaxY = reducedMotion ? 0 : pointer.y * 0.28
    camera.position.x = MathUtils.damp(camera.position.x, 14 + parallaxX, 2.2, delta)
    camera.position.y = MathUtils.damp(camera.position.y, 9 + parallaxY, 2.2, delta)
    camera.lookAt(target.current)
  })

  return null
}
