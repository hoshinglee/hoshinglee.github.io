import type { ComponentType, LazyExoticComponent } from 'react'

import type { ScrollProgressSource } from './scrollProgress'

export type SceneQuality = 'low' | 'medium' | 'high'

export interface PortfolioSceneProps {
  quality: SceneQuality
  reducedMotion: boolean
  scrollProgress: ScrollProgressSource
}

export interface PortfolioSceneModule {
  default: ComponentType<PortfolioSceneProps>
}

export type PortfolioSceneComponent = LazyExoticComponent<
  ComponentType<PortfolioSceneProps>
>
