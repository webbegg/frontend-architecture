# Architecture

Walking skeleton for the dual-framework clean-frontend bet: **hotel search → results → hotel details**, read path only, implemented twice (React and Vue) over one shared bounded context, one API client speaking real HTTP to MSW mock endpoints, and one Tailwind design system. The skeleton apps are throwaway-scale parity proofs, not product seeds.

## Tree

```text
apps/
├── react-booking/          # Vite + React 19 + TanStack Router/Query/Form
└── vue-booking/            # Vite + Vue 3.5 + Vue Router 5 + TanStack Query/Form

packages/
├── hotel-catalog/          # bounded context
│   └── src/
│       ├── domain/         # entities, value objects, repository port
│       ├── application/    # SearchHotels, GetHotelDetails query use-cases
│       ├── infrastructure/ # HttpHotelRepository + wire→domain mappers
│       └── presentation/
│           ├── shared/     # route contracts, URL codec, query factories,
│           │               # domain→prop mappers, amenity display map
│           ├── react/      # 3 screen components (React)
│           └── vue/        # 3 screen components (Vue)
├── shared-kernel/          # Brand<T, B> utility type
├── contracts/              # Zod wire schemas — depends on zod only
├── api-client/             # ky factory + ApiError taxonomy
├── mock-api/               # MSW handlers + fixtures + ?mock= scenarios
├── ui-theme/               # Tailwind v4 semantic tokens, light/dark
├── ui-contracts/           # Space/Tone/ComponentSize/IconName — framework-free
├── ui-recipes/             # tailwind-variants recipes, one per component
├── ui-react/               # 12 primitives + 10 booking components
├── ui-vue/                 # same names, Vue implementations
├── eslint-config/          # flat configs incl. deny-by-default boundaries
└── typescript-config/      # NodeNext, strict
```

## Dependency direction

```text
apps (composition roots — wire everything, own no business rules)
  │
  ├─→ hotel-catalog/presentation/{react|vue}  ─→ ui-{react|vue} ─→ ui-recipes, ui-contracts
  │        │                                        (domain-dumb: props only)
  │        └─→ presentation/shared ─→ application ─→ domain ─→ shared-kernel
  │                 │                     ▲
  │                 │     infrastructure ─┘  (implements the port)
  │                 │         └─→ api-client ─→ contracts ─→ zod
  │                 └─→ contracts
  │
  ├─→ mock-api (DEV-only dynamic import; also test setups) ─→ contracts
  └─→ ui-theme (CSS only)
```

Read-path flow (§ the two tested mapping seams):

```text
screen → query factory → use-case → HttpHotelRepository → api-client → real fetch → MSW
                                          └ wire→domain mapper (seam 1)
screen ← domain Hotel/RoomType ← domain→prop mappers (seam 2) ← presentation/shared
```

Boundaries are deny-by-default and red-tested (see ADR 0004): domain imports nothing but shared-kernel; ui-* packages never see domain or contracts; api-client never knows mock-api exists; apps may not import ky/zod/msw directly.

## How to run

```bash
corepack pnpm install
corepack pnpm dev            # both apps: react :5173, vue :5174 (MSW serves the API)
corepack pnpm test           # unit/integration suites (Vitest + MSW node)
corepack pnpm lint           # includes boundary enforcement
corepack pnpm check-types
corepack pnpm build
```

Failure states are URL-triggerable in either app: append `?mock=404`, `?mock=500`, `?mock=network`, or `?mock=timeout`.

## Decisions

ADRs live in `docs/adr/`: Trip Context echo-through (0001), ky + typed errors (0002), MSW as mock backend (0003), deny-by-default boundaries (0004), ISO date strings (0005).
