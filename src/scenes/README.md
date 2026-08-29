# Scene boundary

`SceneBoundary` is the only place where the portfolio app knows about an optional visual scene. It renders semantic DOM content first, checks WebGL after the page is interactive, and lazy-loads the React Three Fiber city only when supported.

The app supplies the scene through the shared lazy-component contract:

```tsx
const CityScene = lazy(() => import('./city/CityScene'))

<SceneBoundary scene={CityScene} ... />
```

The city generator, camera, guardian, atmosphere, and infrastructure remain separate modules. Portfolio text and controls do not belong inside the canvas. The two scan labels are temporary world annotations rendered only during the guardian's rare scan.

## Visual feature switches

Scene features can be isolated without touching portfolio content:

- `?guardian=off` removes the dark-ring guardian and its scan system.
- `?atmosphere=off` removes depth fog, layered haze, and particles.
- `?scan=off` retains the guardian but disables scanning.
- `?scan=preview` holds the scan reveal for visual review.
- `?quality=low|medium|high` overrides geometry, particle, haze, DPR, and guardian-segment budgets.

The scroll narrative and anomaly-event families remain outside this scene layer for their own implementation issues.
