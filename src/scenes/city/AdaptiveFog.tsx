import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Fog } from 'three'

import { cityPalette } from './config'
import {
  getDecisionWeight,
  getStructureWeight,
  type NarrativeProgressRef,
} from './narrative'

interface AdaptiveFogProps {
  progress: NarrativeProgressRef
}

export function AdaptiveFog({ progress }: AdaptiveFogProps) {
  const fogRef = useRef<Fog>(null)

  useFrame(() => {
    if (!fogRef.current) return
    const structure = getStructureWeight(progress.current)
    const decision = getDecisionWeight(progress.current)
    fogRef.current.near = 22 + structure * 7 + decision * 1.5
    fogRef.current.far = 84 + structure * 9 + decision * 3
  })

  return <fog ref={fogRef} attach="fog" args={[cityPalette.fog, 22, 84]} />
}
