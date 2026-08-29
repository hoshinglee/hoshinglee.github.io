# Gerard Lee — portfolio

React + TypeScript portfolio built with Vite. Portfolio copy lives in `src/content/portfolio.ts`; the React Three Fiber scene is an optional enhancement behind a DOM fallback.

## Local development

Requirements: Node.js 22.12 or newer and npm.

```bash
npm ci
npm run dev
```

Before opening a pull request:

```bash
npm run lint
npm run build
npm run preview
```

The production output is written to `dist/`. Use `?webgl=off` to inspect the canvas fallback, `?motion=reduce` to inspect the reduced-motion path, and `?quality=low|medium|high` to inspect a quality tier.

## Performance and progressive enhancement

- The DOM portfolio and fallback hero render independently of WebGL.
- The city bundle is lazy-loaded after capability detection. Haze, statistical overlays, and micro-events are split into optional chunks.
- Device memory, CPU concurrency, viewport, pointer type, reduced-motion, and data-saver signals select a low, medium, or high scene tier. URL overrides are for review only.
- DPR, geometry density, particles, haze, guardian detail, and overlays are capped by tier. The scene uses no realtime shadows or post-processing.
- Mobile and reduced-motion paths use demand rendering. All tiers pause continuous rendering while the hero is offscreen or the document is hidden.
- A CSS city remains visible while the scene loads and whenever WebGL is unavailable or loses its context.

## Deploy to Cloudflare Pages

This repository produces a static site; it does not require Workers, KV, D1, paid infrastructure, or runtime secrets.

1. In Cloudflare, open **Workers & Pages → Create → Pages → Connect to Git** and select this GitHub repository.
2. Configure the production branch you want Cloudflare to publish.
3. Use build command `npm run build`, output directory `dist`, and Node.js version `22`.
4. Set `VITE_SITE_URL` to the final public origin, without a trailing slash, for example `https://gerard.example`. This sets canonical and social metadata at build time.
5. Deploy, then attach the custom domain in the Pages project. When the domain uses Cloudflare DNS, Cloudflare provisions and renews TLS automatically.
6. Optionally enable Cloudflare Web Analytics from the project dashboard. No analytics token is required in source.

`public/_headers` supplies security and cache headers. `public/_redirects` keeps future client-side routes compatible with direct navigation. After deployment, verify the canonical URL and Open Graph image against the production domain.

## Future AI terminal backend

The current terminal shell and adapter boundary are local-only and make no network requests. Browser code must never contain an LLM provider key. A future Cloudflare Worker can authenticate requests, hold provider credentials as server-side secrets, enforce usage controls, and proxy the model API. That Worker is intentionally not part of the current static deployment.

## Architecture

- `src/app` — page composition
- `src/components` — semantic portfolio UI
- `src/content` — typed, editable portfolio data
- `src/hooks` — capability, motion, and scroll signals
- `src/scenes` — lazy WebGL boundary, quality tiers, and DOM fallback
- `src/terminal` — terminal shell and future response-adapter contract
- `src/styles` — global layout and visual tokens

The legacy Bootstrap/AOS implementation remains recoverable from git history.
