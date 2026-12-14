# frontend-architecture

[![CI](https://github.com/webbegg/frontend-architecture/actions/workflows/ci.yml/badge.svg)](https://github.com/webbegg/frontend-architecture/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![Live demo](https://img.shields.io/badge/demo-live-2f6fde.svg)](https://webbegg.github.io/frontend-architecture/)

**Two frameworks, two businesses, one framework-free domain.**
A hotel-reservations exercise in frontend architecture: a React 19 backoffice
admin and a Vue 3.5 customer booking app share one bounded context, one
Zod-validated API client and one design system. No React or Vue code lives in
the shared packages, and ESLint enforces that rule instead of code review.

![React admin and Vue customer app side by side, dark theme](./docs/screenshots/hero.png)

**Live demo: [webbegg.github.io/frontend-architecture/](https://webbegg.github.io/frontend-architecture/)**, with the [Vue booking app](https://webbegg.github.io/frontend-architecture/vue/) and the [React admin](https://webbegg.github.io/frontend-architecture/react/). It runs in your browser on the MSW mock with fictional data, so each app keeps its own data and a reload starts fresh.

## The idea

Most "same app in two frameworks" demos prove that both frameworks can render
the same screens. This one tests something harder: whether the **domain** can be
written once, with no framework in it, and still serve two different products.

- **Vue** is the customer booking app: search → results → hotel details → book → confirmation. It writes: each booking mints a reservation.
- **React** is the backoffice reservations admin: list → drill-down → cancel. It reads and cancels.
- Both talk to the same `@repo/reservations` context. A reservation freezes a **booking snapshot** (hotel, room, nightly rate, dates, guest) at booking time, so the admin never has to join live catalog data ([ADR 0007](./docs/adr/0007-reservations-freeze-a-booking-snapshot.md)).
- The same domain also runs on a server: `apps/api` is a [Hono](https://hono.dev) app over in-memory adapters, a third framework driving the shared packages ([ADR 0010](./docs/adr/0010-domain-runs-server-side-three-drivers.md)). In dev both apps talk to it through the Vite proxy, so a booking made in the Vue app shows up in the React admin.
- [MSW](https://mswjs.dev) stays as the hermetic test double: unit tests and the default e2e run use it, and `VITE_USE_MOCK=1 pnpm dev` swaps it in for the server. Requests are real HTTP calls through `ky`, validated by Zod, on either backend.

## Screenshots

| Customer booking (Vue) | Reservations admin (React) |
| --- | --- |
| ![Search results](./docs/screenshots/vue-results.png) | ![Reservations list](./docs/screenshots/react-reservations.png) |
| ![Booking form](./docs/screenshots/vue-booking.png) | ![Reservation detail with cancel](./docs/screenshots/react-reservation-detail.png) |

All data is fictional and comes from the seed fixtures in `packages/fixtures`.

## Run it

Requires Node ≥ 22.13 and [pnpm](https://pnpm.io) (the version is pinned in `packageManager`).

```sh
pnpm install
pnpm dev
```

| App | URL |
| --- | --- |
| React reservations admin | <http://localhost:5173> |
| Vue customer booking | <http://localhost:5174> |
| Hono API (`apps/api`) | <http://localhost:8787/api/reservations> |

`pnpm dev` starts all three; the server keeps its data in memory, so a restart
resets it to the seed. To run the apps on MSW instead, use `VITE_USE_MOCK=1 pnpm dev`.
On MSW, failure states can be triggered from the URL in either app: append
`?mock=404`, `?mock=500`, `?mock=network` or `?mock=timeout`.

## Architecture

```text
apps/
  api/             server driver: Hono over the same domain, in-memory adapters
  react-booking/   backoffice admin — React 19, TanStack Router / Query / Table
  vue-booking/     customer booking — Vue 3.5, Vue Router, TanStack Query / Form
packages/          framework-free, shared
  reservations/    bounded context: domain → application → infrastructure → presentation
  hotel-catalog/   customer-side search and details context (Vue app only)
  ui/              design system: tokens, tailwind-variants recipes, light/dark theme
  shared-kernel/   branded ids, TripContext value object
  contracts/       Zod wire schemas
  api-client/      ky factory + typed ApiError taxonomy
  fixtures/        seed data both backends share
  mock-api/        MSW handlers, ?mock= scenarios
  e2e/             Playwright, one suite per app
  eslint-config/   flat configs incl. deny-by-default boundaries
```

```text
app bootstrap (composition root) ─→ app screens ─→ app ui (blind kit) ─→ @repo/ui
                                        │
                                        └─→ context/presentation + domain
context:  presentation → application → domain → shared-kernel
          infrastructure (implements the port) → api-client → contracts → zod
```

Key rules, all enforced by lint with a deny-by-default policy
([ADR 0004](./docs/adr/0004-deny-by-default-boundaries.md)):

- **Domain is pure.** It imports only `shared-kernel`; the bounded contexts carry no React or Vue allowance at any layer.
- **UI kits are blind.** Components in `apps/*/src/ui` receive props only and never see screens, contexts or contracts.
- **Composition happens once.** Only each app's `bootstrap` wires layers together.
- **No deep imports.** `exports` maps, `NodeNext` resolution and the lint rules all forbid reaching into another package's internals.

The boundary rules have their own tests (`packages/eslint-config/boundaries.test.mjs`), so
a loosened policy turns the suite red. The full topology and rationale are in
[`ARCHITECTURE.md`](./ARCHITECTURE.md); decisions are recorded as twelve ADRs in
[`docs/adr/`](./docs/adr).

## Tests

```sh
pnpm lint          # includes boundary enforcement
pnpm check-types
pnpm test          # 315 Vitest tests: domain, application, adapters, contracts, API client, server, boundaries, and both apps' components and screens
pnpm build
pnpm check:adrs    # every ADR states its status
pnpm test:e2e      # 5 Playwright flows on MSW; starts both dev servers itself
pnpm test:e2e:hono # the same flows against live Hono servers
pnpm test:e2e:demo # builds the Pages demo and tests it under its base path
```

`test:e2e` needs a Playwright browser (`pnpm --filter @repo/e2e exec playwright install chromium`).
Set `PW_CHANNEL=chrome` to use an installed Chrome instead. The README
screenshots are regenerated with `pnpm screenshots` while a freshly started `pnpm dev` is running.

CI runs lint, type-check, unit tests and build, then the e2e suite on MSW, again on Hono, and against the demo build, on every push and pull request. Every push to `main` redeploys the demo.

## Stack

TypeScript · React 19 · Vue 3.5 · TanStack (Router, Query, Table, Form) · Vite 8 · Tailwind CSS 4 + tailwind-variants · Zod 4 · ky · MSW · Hono · Vitest + Testing Library · Playwright · pnpm workspaces + Turborepo · ESLint (boundaries plugin)

Dependency versions are pinned once in the pnpm catalog (`pnpm-workspace.yaml`), with a
separate catalog per framework so the two apps cannot drift apart.

## Roadmap

The path to 1.0 (a UI vocabulary decision, a live demo, stable contracts) is in
[ROADMAP.md](./ROADMAP.md).

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md). Report security issues privately, as described in [SECURITY.md](./SECURITY.md).

## License

[MIT](./LICENSE) © Marcos Juan
