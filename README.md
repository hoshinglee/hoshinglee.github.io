# Gerard Lee — portfolio

The portfolio frontend is a React + TypeScript application built with Vite. Portfolio copy lives in `src/content/portfolio.ts`; visual scene code is isolated under `src/scenes` so WebGL remains an optional enhancement.

## Local development

```bash
npm install
npm run dev
```

Quality checks:

```bash
npm run lint
npm run build
```

## Cloudflare Pages

Create a Pages project from this repository with:

- Build command: `npm run build`
- Build output directory: `dist`
- Node.js version: `22`

The output is a static site and does not require Workers, paid services, environment variables, or a WebGL-capable client. The files in `public/` are copied to the deployment root, including Cloudflare Pages response headers.

## Architecture

- `src/app` — page composition
- `src/components` — semantic portfolio UI
- `src/content` — typed, editable portfolio data
- `src/scenes` — lazy WebGL boundary and DOM fallback; issue #3 owns the first R3F scene
- `src/terminal` — terminal shell and future response-adapter contract
- `src/styles` — global layout and visual tokens

The legacy Bootstrap/AOS implementation remains recoverable from git history.
