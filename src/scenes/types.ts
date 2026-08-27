import type { ComponentType, LazyExoticComponent } from 'react'

export type SceneQuality = 'low' | 'medium' | 'high'

export interface PortfolioSceneProps {
  quality: SceneQuality
  reducedMotion: boolean
}

export interface PortfolioSceneModule {
  default: ComponentType<PortfolioSceneProps>
}

export type PortfolioSceneComponent = LazyExoticComponent<
  ComponentType<PortfolioSceneProps>
>
