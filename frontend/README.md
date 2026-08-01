# Bharat Earth

National AI Digital Twin Platform — frontend application.

## Stack

React 18 · TypeScript (strict) · Vite · Tailwind CSS · React Three Fiber / Three.js · Framer Motion · GSAP · Zustand

## Getting started

```bash
npm install
cp .env.example .env
npm run dev
```

Other scripts: `npm run build`, `npm run preview`, `npm run typecheck`, `npm run lint`.

## Architecture

```
src/
  app/                Router config (routes.tsx) and top-level providers (providers.tsx)
  layout/              AppShell, Navbar, Sidebar, StatusBar, PageContainer, nav registry
  pages/               One folder per route module (CommandCenter, Layers, Simulation, ...)
  components/
    ui/                Design-system primitives: Button, IconButton, Badge, Spinner,
                        Skeleton, Divider, Tooltip, EmptyState
    feedback/           ErrorBoundary/ErrorFallback, LoadingScreen, PageLoader, Toast system
    motion/             Shared Framer Motion variants + PageTransition wrapper
  store/               Zustand stores — useUIStore, useToastStore, useSystemStore
  api/                 Typed fetch client, ApiError, endpoint registry, useApi hook
  hooks/               useMediaQuery, useBreakpoint/useDeviceTier, useClock
  lib/                 cn() + formatters (utils.ts), app-wide constants
  styles/              globals.css (Tailwind layers, resets, mission-control utility classes)
  types/               Shared domain types
```

### Conventions

- **Path alias**: `@/*` → `src/*`.
- **New route module**: add `src/pages/<Name>/<Name>Page.tsx`, register it in
  `src/app/routes.tsx` (lazy import) and `src/layout/navItems.ts` (sidebar entry).
- **New API resource**: add paths to `src/api/endpoints.ts`, call through `apiClient`
  from `src/api/client.ts`, surface loading/error state with `useApi`.
- **New global UI state**: add a Zustand store under `src/store/`, export it from
  `src/store/index.ts`.
- **Design tokens** (color, type, spacing, motion) live in `tailwind.config.ts` — extend
  the token scales there rather than hard-coding one-off values in components.
- Toasts: call `toast.success()/.error()/.warning()/.info()` from `src/store/useToastStore.ts`
  anywhere in the app, including outside React components.

### Design system

Dark, mission-control-grade UI: `void`/`surface`/`line`/`ink` neutrals, `saffron` (primary/alert)
and `azure` (data/telemetry) accents, `signal` tones for status (green/red/amber). Display type
is Space Grotesk, body is Inter, data/telemetry readouts use JetBrains Mono.
