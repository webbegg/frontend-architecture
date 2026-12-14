# MSW as the mock backend

**Status:** Accepted. [ADR 0010](./0010-domain-runs-server-side-three-drivers.md) adds a real server beside the mock.

The slice needs **real HTTP** (the api-client bet is only proven if actual requests cross the wire), but no real backend exists. We chose **MSW 2 service-worker interception** over a Vite dev-middleware or a standalone mock server.

- One handler set (`@repo/mock-api`) serves both browser dev (`setupWorker`) and Node tests (`setupServer`); handler paths use a wildcard origin (`*/api/hotels`) so the same handlers match any dev port and test base URL.
- Each app commits its own `public/mockServiceWorker.js` copy (root `msw.workerDirectory` config; re-run `pnpm msw:init` after msw bumps).
- Dev wiring is a dynamic import gated on `import.meta.env.DEV` — msw stays out of prod bundles; `onUnhandledRequest: "bypass"` keeps the worker silent for Vite/HMR traffic.
- Failure scenarios are URL-triggerable from either app: `?mock=404|500|network|timeout` (`src/scenarios.ts`), returning the contract error envelope so Zod parses error bodies too.

## Considered Options

- **MSW service worker (chosen)** — requests visible in devtools, identical handlers in tests, zero server process.
- **Vite dev middleware** — couples the mock to each app's Vite config; nothing reusable in Node tests.
- **Standalone mock server** — an extra process to manage; the slice gains nothing from real network sockets.

## Consequences

Only app composition roots and test setups may import `@repo/mock-api` (lint-enforced; `api-client` importing it is a red-tested banned edge). The mock is dev/test infrastructure composed at the edges, not part of the architecture under test.
