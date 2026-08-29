import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { MathUtils } from 'three'

import type { ScrollProgressSource } from '../scrollProgress'
import type { NarrativeMode } from './config'
import type { NarrativeProgressRef } from './narrative'

interface NarrativeControllerProps {
  mode: NarrativeMode
  progressRef: NarrativeProgressRef
  reducedMotion: boolean
  source: ScrollProgressSource
}

function resolveProgress(mode: NarrativeMode, source: ScrollProgressSource) {
  if (mode === 'off' || mode === 'mess') return 0
  if (mode === 'structure') return 0.58
  if (mode === 'decision') return 1
  return source.getCurrent()
}

export function NarrativeController({
  mode,
  progressRef,
  reducedMotion,
  source,
}: NarrativeControllerProps) {
  const invalidate = useThree((state) => state.invalidate)
  const target = useRef(resolveProgress(mode, source))
  const initialized = useRef(false)

  useEffect(() => {
    const syncTarget = () => {
      target.current = resolveProgress(mode, source)
      if (reducedMotion) progressRef.current = target.current
      invalidate()
    }

    syncTarget()
    return source.subscribe(syncTarget)
  }, [invalidate, mode, progressRef, reducedMotion, source])

  useFrame((_, delta) => {
    if (!initialized.current) {
      progressRef.current = target.current
      initialized.current = true
      if (reducedMotion) invalidate()
      return
    }

    if (reducedMotion) {
      progressRef.current = target.current
      return
    }

    progressRef.current = MathUtils.damp(progressRef.current, target.current, 4.8, delta)
  }, -100)

  return null
}
