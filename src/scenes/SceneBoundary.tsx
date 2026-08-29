import {
  Component,
  Suspense,
  useEffect,
  useState,
  type ErrorInfo,
  type ReactNode,
} from 'react'
import { supportsWebGL } from './capabilities'
import type { ScrollProgressSource } from './scrollProgress'
import type { PortfolioSceneComponent, SceneQuality } from './types'

interface SceneErrorBoundaryProps {
  children: ReactNode
  fallback: ReactNode
}

interface SceneErrorBoundaryState {
  failed: boolean
}

class SceneErrorBoundary extends Component<
  SceneErrorBoundaryProps,
  SceneErrorBoundaryState
> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.warn('Optional WebGL scene failed; using the DOM fallback.', {
      error,
      info,
    })
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

interface SceneFallbackProps {
  state: 'static' | 'checking' | 'unsupported'
}

function SceneFallback({ state }: SceneFallbackProps) {
  return (
    <div className="scene-fallback" data-scene-state={state} aria-hidden="true">
      <div className="scene-grid" />
      <div className="scene-column scene-column-one" />
      <div className="scene-column scene-column-two" />
      <div className="scene-column scene-column-three" />
      <div className="scene-signal">
        <span>WORLD LAYER / 00</span>
        <span>{state === 'unsupported' ? 'STATIC FALLBACK' : 'INTERFACE READY'}</span>
      </div>
    </div>
  )
}

interface SceneBoundaryProps {
  scene?: PortfolioSceneComponent
  quality?: SceneQuality
  reducedMotion: boolean
  scrollProgress: ScrollProgressSource
}

export function SceneBoundary({
  scene: Scene,
  quality = 'medium',
  reducedMotion,
  scrollProgress,
}: SceneBoundaryProps) {
  const [status, setStatus] = useState<'checking' | 'ready' | 'unsupported'>(
    Scene ? 'checking' : 'unsupported',
  )

  useEffect(() => {
    if (!Scene) {
      return
    }

    const schedule = window.requestIdleCallback ?? ((task) => window.setTimeout(task, 1))
    const cancel = window.cancelIdleCallback ?? window.clearTimeout
    const handle = schedule(() => {
      setStatus(supportsWebGL() ? 'ready' : 'unsupported')
    })

    return () => cancel(handle)
  }, [Scene])

  const fallback = (
    <SceneFallback state={status === 'checking' ? 'checking' : 'unsupported'} />
  )

  if (!Scene || status !== 'ready') {
    return <div className="scene-boundary">{fallback}</div>
  }

  return (
    <div className="scene-boundary">
      <SceneErrorBoundary fallback={fallback}>
        <Suspense fallback={fallback}>
          <Scene
            quality={quality}
            reducedMotion={reducedMotion}
            scrollProgress={scrollProgress}
          />
        </Suspense>
      </SceneErrorBoundary>
    </div>
  )
}
