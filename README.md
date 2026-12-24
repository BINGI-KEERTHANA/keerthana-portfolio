# Keerthana Bingi — Portfolio

Personal portfolio website built with React, TypeScript, Vite, and Three.js.

## Features

- Responsive portfolio pages (Home, About, Skills, Projects, Experience, Contact, Resume)
- Project and skills interlinking
- Interactive 3D visual elements with reduced-motion and fallback support
- Dark/light theme and recruiter/immersive modes
- Public-safe content build mode

## Tech Stack

- React 19 + TypeScript
- Vite
- React Router
- Motion
- Three.js / React Three Fiber
- Playwright + Vitest

## Getting Started

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev` — start development server
- `npm run build` — typecheck, generate content, and build
- `npm run preview` — preview production build
- `npm run typecheck` — TypeScript checks
- `npm run lint` — ESLint
- `npm run test` — Vitest unit tests

## Content Build Modes

The build uses `scripts/build-public-content.mjs`.

- Local mode (default for non-production): uses local source data/assets when available.
- Public mode (`PORTFOLIO_MODE=public`): excludes private local-only assets and restricted project content from generated output.

If local source data files are not present, the build falls back to the tracked generated content.

## Notes

- Private certificates/resumes and internal source data are intentionally excluded from version control.
- Some deployment metadata (canonical URL/sitemap/domain configuration) is deferred until deployment.
