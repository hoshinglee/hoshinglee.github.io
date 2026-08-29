import type { SceneQuality } from '../../types'
import type { CityFeatureConfig } from '../config'

export function shouldEnableMicroEvents(
  features: CityFeatureConfig,
  quality: SceneQuality,
  reducedMotion: boolean,
) {
  const anyFamilyEnabled = Object.values(features.eventFamilies).some(Boolean)
  return (
    !reducedMotion &&
    quality !== 'low' &&
    features.eventMode !== 'off' &&
    anyFamilyEnabled
  )
}
