# Architecture

Walking skeleton for the dual-framework clean-frontend bet: **hotel search → results → hotel details**, read path only, implemented twice (React and Vue) over one shared bounded context, one API client speaking real HTTP to MSW mock endpoints, and one Tailwind design system. The skeleton apps are throwaway-scale parity proofs, not product seeds.

**Topology (restructured — see ADR 0006):** framework-dependent code lives *inside* its app; `packages/` holds only cleanly-shared, framework-free code. Each app owns its components (`src/ui`), its screens (`src/screens`), and its composition root (`src/bootstrap`). The design system is one merged framework-free package, `@repo/ui`.

## Tree

```text
apps/
├── react-booking/          # Vite + React 19 + TanStack Router/Query/Form
│   └── src/
│       ├── bootstrap/      # composition root: mount, dependencies, query-client, router
│       ├── screens/        # 3 screens + RootLayout + HotelCatalogProvider (app-screens)
│       └── ui/             # 22 blind components (12 primitives + 10 booking); ex-ui-react
└── vue-booking/            # Vite + Vue 3.5 + Vue Router + TanStack Query/Form
    └── src/
        ├── bootstrap/      # composition root: mount, App.vue, dependencies, query-client, router
        ├── screens/        # same 3 screens + RootLayout + context.ts (app-screens)
        └── ui/             # same component names, Vue implementations; ex-ui-vue

packages/
├── hotel-catalog/          # bounded context — framework-free end to end
│   └── src/
│       ├── domain/         # entities, value objects, repository port
│       ├── application/    # SearchHotels, GetHotelDetails query use-cases
│       ├── infrastructure/ # HttpHotelRepository + wire→domain mappers
│       └── presentation/   # promoted from presentation/shared: route contracts, URL codec,
│                           # query factories, domain→prop mappers, amenity/error display,
│                           # trip-context — framework-free (NO react/vue)
├── ui/                     # merged design system, framework-free
│   └── src/
│       ├── tokens.ts       # Space/Tone/ComponentSize/IconName (ex-ui-contracts) — @repo/ui/tokens
│       ├── recipes.ts      # tailwind-variants recipes, one per component (ex-ui-recipes)
│       └── theme.css       # Tailwind v4 semantic tokens, light/dark (ex-ui-theme)
├── shared-kernel/          # Brand<T, B> utility type
├── contracts/              # Zod wire schemas — depends on zod only
├── api-client/             # ky factory + ApiError taxonomy
├── mock-api/               # MSW handlers + fixtures + ?mock= scenarios
├── e2e/                    # Playwright — one spec suite run against both apps (parity gate)
├── eslint-config/          # flat configs incl. deny-by-default boundaries
└── typescript-config/      # NodeNext, strict
```

## Dependency direction

```text
apps/*/src/bootstrap (composition root — wires everything, owns no business rules)
  │
  ├─→ apps/*/src/screens ─→ apps/*/src/ui ─→ @repo/ui + framework
  │        │                    (blind kit: props only — never sees screens/hotel-catalog)
  │        └─→ @repo/hotel-catalog/{presentation, domain} + @repo/contracts + framework
  │
  ├─→ @repo/hotel-catalog/{domain, application, infrastructure, presentation}
  ├─→ @repo/api-client ─→ @repo/contracts ─→ zod
  ├─→ @repo/mock-api (DEV-only dynamic import; also test setups) ─→ @repo/contracts
  └─→ @repo/ui (theme.css)
```

Inside the bounded context:

```text
presentation ─→ application ─→ domain ─→ shared-kernel
     │              ▲
     │   infrastructure ─┘  (implements the port) ─→ api-client ─→ contracts ─→ zod
     └─→ contracts, @repo/ui/tokens
```

Read-path flow (§ the two tested mapping seams):

```text
screen → query factory → use-case → HttpHotelRepository → api-client → real fetch → MSW
                                          └ wire→domain mapper (seam 1)
screen ← domain Hotel/RoomType ← domain→prop mappers (seam 2) ← hotel-catalog/presentation
```

Boundaries are deny-by-default and red-tested (see ADR 0004, extended into the apps by the restructure): the element model reaches inside each app, so `apps/*/src/{ui,screens,bootstrap}` are first-class elements ordered before the generic `apps/*` catch-all.

- **app-ui** is a **blind kit** — it may import only `@repo/ui` and its own framework; it never sees screens, hotel-catalog, or contracts. This invariant is what makes merging the design system into one framework-free `@repo/ui` worthwhile.
- **app-screens** reach `app-ui` + hotel-catalog `presentation`+`domain` + `@repo/contracts` + framework only — not application, infrastructure, api-client, or `@repo/ui` directly.
- **app-bootstrap** is the only composition root: it wires all hotel-catalog layers, api-client, mock-api, `@repo/ui`, and framework mount libs.
- **hotel-catalog** carries no react/vue allow at any layer, so framework purity falls out of deny-by-default for free; `@repo/ui` is one flat framework-free element.

## Parity

React and Vue divergence is accepted at the component layer — each app's `src/ui` may differ in inventory and prop shapes. Parity is enforced at the **observable** layer instead (see the parity decision, issue #13):

- **Visual parity** is bound by the shared `@repo/ui/recipes` + `theme.css`; both app builds emit a **byte-identical** stylesheet.
- **Behavioral/content parity** is bound by the `packages/e2e` Playwright suite — one spec run against both apps.

There is no structural cross-app check (no matching-component-set test, no shared prop-contract types).

## How to run

```bash
corepack pnpm install
corepack pnpm dev            # both apps: react :5173, vue :5174 (MSW serves the API)
corepack pnpm test           # unit/integration suites (Vitest + MSW node) incl. boundary tests
corepack pnpm lint           # includes boundary enforcement
corepack pnpm check-types
corepack pnpm build
```

Failure states are URL-triggerable in either app: append `?mock=404`, `?mock=500`, `?mock=network`, or `?mock=timeout`.

## Decisions

ADRs live in `docs/adr/`: Trip Context echo-through (0001), ky + typed errors (0002), MSW as mock backend (0003), deny-by-default boundaries (0004), ISO date strings (0005), framework code into apps (0006).
