# Scene boundary

`SceneBoundary` is the only place where the portfolio app knows about an optional visual scene. It renders semantic DOM content first, checks WebGL after the page is interactive, and lazy-loads the React Three Fiber city only when supported.

The app supplies the scene through the shared lazy-component contract:

```tsx
const CityScene = lazy(() => import('./city/CityScene'))

<SceneBoundary scene={CityScene} ... />
```

The city generator, camera, guardian, atmosphere, infrastructure, and scroll narrative remain separate modules. Portfolio text and controls do not belong inside the canvas. The few scene labels are data-native world annotations, not portfolio content.

## Native scroll narrative

`useHeroScrollProgress` normalizes the hero's native document-scroll travel to `0...1`. It publishes through a small mutable subscription source, so scroll events never cause React component rerenders. `NarrativeController` consumes that value inside React Three Fiber and damps it for smooth interpolation; its first frame uses the exact current value so browser scroll restoration and direct navigation resolve to the correct visual state.

The scene maps that progress to two overlapping weights: structure and decision. Cluster prisms, selected graph edges, projected paths, confidence rings, unresolved bounds, and sparse priority markers share those weights. Fog, haze, particles, and ghost geometry also respond, but never fully disappear. No listener cancels, rewrites, or programmatically advances scrolling.

With `prefers-reduced-motion`, the canvas uses demand rendering, all autonomous scene motion is disabled, and scroll values are applied directly without damping. The same three information states remain available as a low-motion equivalent.

## Rare micro-events

`MicroEventScheduler` is a seeded, render-agnostic state machine. It selects one enabled family, advances that family's named phases, and schedules the next run only after the current event completes. The default first delay is 24–36 seconds and the following cooldown is 54–86 seconds, keeping long quiet intervals around short, subtle sequences. A weighted selection favors system events over the rarer human outlier and avoids immediately repeating the same family.

Cyber intrusion, invalidated prediction, and human anomaly are separate render modules. They consume one read-only scheduler frame and cannot overlap. Low-quality and reduced-motion scenes do not mount the event system. The canvas remains pointer-transparent, and no event listener changes scrolling or input.

## Visual feature switches

Scene features can be isolated without touching portfolio content:

- `?guardian=off` removes the dark-ring guardian and its scan system.
- `?atmosphere=off` removes depth fog, layered haze, and particles.
- `?scan=off` retains the guardian but disables scanning.
- `?scan=preview` holds the scan reveal for visual review.
- `?narrative=mess|structure|decision` holds one scroll state for visual review.
- `?narrative=off` removes issue #5's statistical overlay family.
- `?motion=reduce` previews the same path used by `prefers-reduced-motion`.
- `?event=cyber|prediction|human|cycle` uses seeded short-delay review timing.
- `?event=<family>&eventPhase=<phase>` holds one deterministic event phase.
- `?events=off` disables the whole event layer.
- `?cyber=off`, `?prediction=off`, and `?human=off` disable families independently.
- `?quality=low|medium|high` overrides geometry, particle, haze, DPR, and guardian-segment budgets.

Portfolio UI and terminal behavior remain outside this scene layer for their own implementation issue.
