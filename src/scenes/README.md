# Scene boundary

`SceneBoundary` is the only place where the portfolio app knows about an optional visual scene. It renders semantic DOM content first, checks WebGL after the page is interactive, and lazy-loads a supplied scene module only when supported.

Issue #3 can add `city/CityScene.tsx` using React Three Fiber and Drei, create its lazy component at module scope, and supply it from the app with:

```tsx
const CityScene = lazy(() => import('./city/CityScene'))

<SceneBoundary scene={CityScene} ... />
```

Guardian, overlay, and event systems should remain separate scene modules in their respective follow-up issues. Portfolio text and controls do not belong inside the canvas.
