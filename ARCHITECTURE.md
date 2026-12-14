# Architecture

Two applications, two businesses, one shared framework-free middle. **Vue is the customer booking app** (hotel search → results → details → book → confirm, a write path that mints reservations); **React is the backoffice reservations admin** (list → drill-down → cancel). Both drive one shared `reservations` bounded context plus one API client speaking real HTTP to MSW mock endpoints and one Tailwind design system. This grew out of a walking skeleton that proved *parity* — two frameworks rendering one identical read-only screen set; the reframed bet (map #16, ADR 0009) is **sharing**: two frameworks *and two businesses* over one framework-free domain.

**Topology (restructured — see ADR 0006):** framework-dependent code lives *inside* its app; `packages/` holds only cleanly-shared, framework-free code. Each app owns its components (`src/ui`), its screens (`src/screens`), and its composition root (`src/bootstrap`). The design system is one merged framework-free package, `@repo/ui`.

## Tree

```text
apps/
├── api/                    # the server driver: Hono over the real domain (ADR 0010)
│   └── src/                # app (6 routes + error envelope), http (validation, wire
│                           # projections), dependencies (composition root), index (boot)
├── react-booking/          # backoffice admin — Vite + React 19 + TanStack Router/Query/Table
│   └── src/
│       ├── bootstrap/      # composition root: mount, dependencies, query-client, router
│       ├── screens/        # reservations list + /:id detail/cancel + RootLayout + ReservationsProvider
│       └── ui/             # blind components (primitives + StatusBadge); ex-ui-react
└── vue-booking/            # customer booking — Vite + Vue 3.5 + Vue Router + TanStack Query/Form
    └── src/
        ├── bootstrap/      # composition root: mount, App.vue, dependencies, query-client,
        │                   # router, room-rates (the customer's price origin — ADR 0008)
        ├── screens/        # search → results → details → booking → confirmation (app-screens)
        └── ui/             # Vue components incl. catalog kit (HotelCard, RoomCard…); ex-ui-vue

packages/                   # only cleanly-shared, framework-free code (NO react/vue)
├── reservations/           # the shared bounded context — both apps' spine
│   └── src/
│       ├── domain/         # confirmed→cancelled state machine, frozen Booking Snapshot
│       │                   # (ADR 0007), frozen nightly rate + derived total (ADR 0008),
│       │                   # branded ids, canCancel/cancel policy
│       ├── application/    # create/cancel commands + get/list queries over a repository port
│       ├── infrastructure/ # HttpReservationRepository (clients), InMemoryReservationRepository
│       │                   # (the server), DTO↔domain mappers (§ the only both-sides layer)
│       └── presentation/   # query keys/options, mutation factories, prop-mappers reading the
│                           # frozen snapshot, buildBookingSnapshot (write-path), money/date format
├── hotel-catalog/          # customer-only bounded context (search/results/details) — Vue app only
│   └── src/                # domain / application / infrastructure / presentation, framework-free
├── ui/                     # merged design system, framework-free
│   └── src/
│       ├── tokens.ts       # Space/Tone/ComponentSize/IconName — @repo/ui/tokens
│       ├── recipes.ts      # tailwind-variants recipes, one per component (incl. badgeRecipe)
│       └── theme.css       # Tailwind v4 semantic tokens, light/dark
├── shared-kernel/          # Brand<T, B> utility type + TripContext value object
├── contracts/              # Zod wire schemas (hotel + reservation + shared) — depends on zod only
├── api-client/             # ky factory + ApiError taxonomy
├── fixtures/               # seed data (hotels + reservations) as contract DTOs, shared by both backends (ADR 0011)
├── mock-api/               # MSW handlers over @repo/fixtures + ?mock= scenarios
├── e2e/                    # Playwright — per-app suites: react-admin + vue-booking (ADR 0009)
├── eslint-config/          # flat configs incl. deny-by-default boundaries
└── typescript-config/      # NodeNext, strict
```

## Dependency direction

The Vue app wires both contexts (it searches the catalog *and* writes reservations); the React admin wires `reservations` only (the catalog was torn out — ADR 0007's frozen snapshot means the admin never joins live catalog).

```text
apps/*/src/bootstrap (composition root — wires everything, owns no business rules)
  │
  ├─→ apps/*/src/screens ─→ apps/*/src/ui ─→ @repo/ui + framework
  │        │                    (blind kit: props only — never sees screens/contexts)
  │        └─→ @repo/reservations/{presentation, domain}      (both apps)
  │            + @repo/hotel-catalog/{presentation, domain}   (Vue customer only)
  │            + @repo/contracts + framework
  │
  ├─→ @repo/reservations/{domain, application, infrastructure, presentation}   (both apps)
  ├─→ @repo/hotel-catalog/{domain, application, infrastructure, presentation}  (Vue only)
  ├─→ @repo/api-client ─→ @repo/contracts ─→ zod
  ├─→ @repo/mock-api (DEV-only dynamic import; also test setups) ─→ @repo/contracts
  └─→ @repo/ui (theme.css)
```

Inside a bounded context (both `reservations` and `hotel-catalog` share this shape):

```text
presentation ─→ application ─→ domain ─→ shared-kernel
     │              ▲
     │   infrastructure ─┘  (implements the port) ─→ api-client ─→ contracts ─→ zod
     └─→ contracts, @repo/ui/tokens
```

The server driver (ADR 0010) is the third framework bound to the same middle. Its composition root maps the shared seed into in-memory adapters that run the real domain:

```text
apps/api/src/dependencies ─→ @repo/{reservations,hotel-catalog}/{application, infrastructure}
                         └─→ @repo/fixtures ─→ @repo/contracts
apps/api/src/app ─→ hono + @repo/contracts (validation) + the contexts' domain and infrastructure
                    (never api-client, mock-api, ui or presentation)
```

Reservations flow — the customer writes, the admin reads and cancels, over one frozen snapshot:

```text
Vue booking  → create mutation → CreateReservation → HttpReservationRepository → Hono or MSW   (freezes the snapshot)
React admin  → list/detail query + cancel mutation → Get/List/CancelReservation → …    (reads the frozen snapshot)
                                                          └ DTO↔domain mapper (infrastructure — the only both-sides layer)
screen ← ReservationRowProps / ReservationDetailProps ← prop-mappers ← reservations/presentation
```

Boundaries are deny-by-default and red-tested (see ADR 0004, extended into the apps by the restructure): the element model reaches inside each app, so `apps/*/src/{ui,screens,bootstrap}` are first-class elements ordered before the generic `apps/*` catch-all.

- **app-ui** is a **blind kit** — it may import only `@repo/ui` and its own framework; it never sees screens, the bounded contexts, or contracts. This invariant is what makes merging the design system into one framework-free `@repo/ui` worthwhile.
- **app-screens** reach `app-ui` + the contexts' `presentation`+`domain` + `@repo/contracts` + framework only — not application, infrastructure, api-client, or `@repo/ui` directly. In particular `app-screens` reaches the commands only through `reservations/presentation`'s mutation factories, never `application` directly.
- **app-bootstrap** is the only composition root of each frontend: it wires every context layer, api-client, mock-api, `@repo/ui`, and framework mount libs.
- **app-api** is one flat element for the server: the contexts' framework-free layers, `contracts`, `fixtures`, `shared-kernel`, and `hono` only. It never imports `api-client` (the server is the origin), `mock-api`, `ui`, `presentation`, or `zod`.
- **reservations** and **hotel-catalog** carry no react/vue allow at any layer, so framework purity falls out of deny-by-default for free; `@repo/ui` is one flat framework-free element.

## Sharing (formerly Parity — reframed, see ADR 0009)

The skeleton proved *parity* — two frameworks rendering one identical screen set. As React becomes the backoffice reservations admin and Vue the customer booking app (map #16), that app-level parity is **retired** and replaced by a **sharing** invariant: two frameworks *and two businesses* over one framework-free middle (`@repo/reservations` + `@repo/ui` + `@repo/contracts` + `@repo/api-client`).

What holds the sharing invariant:

- **Design-system parity survives, structurally.** For any component *both* apps render, the CSS the shared `@repo/ui` recipe emits is identical — held by both apps importing the same `@repo/ui/recipes` + `theme.css`. This is a structural consequence, not a checked gate (there is no CSS-diff test).
- **Shape** is held by deny-by-default **boundary lint** (ADR 0004) — the apps can only reach their allowed edges.
- **Reuse** is legible in the **dependency graph** — both apps depend on the shared packages; the shared-code thesis is proven by that plus green per-app flows, not by a bespoke "did you import it" gate.
- **Behavior** is held by **per-app e2e** — `packages/e2e` now carries two app-scoped Playwright projects (`react-admin`: list → drill-down → cancel; `vue-booking`: search → book → confirm), each pinned by `testMatch` to its own app. The single spec that once ran against both apps is gone.

What retired: the **byte-identical full stylesheet** claim (never enforced; impossible once inventories diverge) and the **single shared `packages/e2e` suite** (physically torn down in issue #23 — its old smoke/errors/screenshots specs deleted and replaced by the two per-app suites above). There remains no structural cross-app sameness check (no matching-component-set test, no shared prop-contract types). Supersedes issue #13.

## How to run

```bash
pnpm install
pnpm dev            # react admin :5173, vue customer :5174, Hono api :8787 (the apps reach it via the Vite /api proxy)
VITE_USE_MOCK=1 pnpm dev   # the same, but MSW answers /api in the browser
pnpm --filter @repo/api dev   # only the Hono server (PORT overrides 8787)
pnpm test           # unit/integration suites (Vitest + MSW node) incl. boundary tests, and each app's
                    # component and screen tests (Testing Library in jsdom, fakes injected through
                    # the same provider/inject seams the composition roots use)
pnpm lint           # includes boundary enforcement
pnpm check-types
pnpm build
pnpm test:e2e       # per-app Playwright flows on MSW (starts both dev servers itself)
pnpm test:e2e:hono  # the same flows on live Hono, one fresh server per app
pnpm build:demo     # the static Pages demo into .demo/ (MSW in the build)
pnpm test:e2e:demo  # build it, then test it under its Pages base path
```

The e2e suites are separate from `pnpm test` (they need browsers + running dev servers). `test:e2e` runs both app projects; scope to one with `pnpm --filter @repo/e2e exec playwright test --project=react-admin` (or `vue-booking`).

### Three drivers, two backends in dev

`pnpm dev` runs the whole stack on the real domain: each Vite dev server proxies `/api` to the Hono server (`PORT`, default 8787, moves both ends), so the apps keep their relative `baseUrl` and stay same-origin. With `VITE_USE_MOCK=1` the MSW worker starts in the app shell and answers `/api` before the proxy is reached. The server is strict where the mock is lenient (ADR 0010 lists the divergences), and its in-memory store resets on restart.

Failure states are URL-triggerable in either app on MSW: append `?mock=404`, `?mock=500`, `?mock=network`, or `?mock=timeout`. The server has no failure injection.

### The live demo

The demo on GitHub Pages is a third way to run the apps: production builds with no server at all. `scripts/build-demo.mjs` builds each app with `VITE_DEMO=1` and `--base /frontend-architecture/<app>/`, so the composition root starts the MSW worker from the app's own base and both routers take `BASE_URL` as their base. Root-absolute links and images go through each app's `ui/with-base.ts`; everywhere else `BASE_URL` is `/` and nothing changes. Pages has no single-page-app fallback, so `demo/404.html` sends a deep link to its app's index as `?redirect=<path>`, and an inline script in `index.html` restores it before the router starts. `pnpm test:e2e:demo` checks all of this against a server with Pages' semantics, and `.github/workflows/pages.yml` deploys every push to `main`. Builds without `VITE_DEMO` still contain no MSW code.

## Decisions

ADRs live in `docs/adr/`: Trip Context echo-through (0001), ky + typed errors (0002), MSW as mock backend (0003), deny-by-default boundaries (0004), ISO date strings (0005), framework code into apps (0006), reservations freeze a booking snapshot (0007), reservations freeze a nightly price / total derived (0008), parity reframe to two-business topology (0009), the domain runs server-side with three drivers (0010), shared seed fixtures in `@repo/fixtures` (0011), tailwind-variants recipes stay the UI vocabulary, daisyUI not adopted (0012).
