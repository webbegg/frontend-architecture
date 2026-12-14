# Deny-by-default dependency boundaries

**Status:** Accepted. Extended by [ADR 0006](./0006-framework-code-into-apps.md), [ADR 0010](./0010-domain-runs-server-side-three-drivers.md) and [ADR 0011](./0011-shared-seed-fixtures-in-repo-fixtures.md).

> **Extended post-restructure (see ADR 0006, issue #12).** The element model below now reaches *into* the apps: `apps/*/src/{ui,screens,bootstrap}` are first-class elements (ordered before a generic `apps/*` catch-all), the three `ui-*` packages are one flat framework-free `ui`, and `hotel-catalog`'s `presentation` is promoted (react/vue sub-splits gone). The mechanism and rationale below are unchanged; ADR 0006 holds the current policy matrix. The pre-restructure element names (`ui-react`, `ui-vue`, `ui-contracts`, `presentation-{react,vue,shared}`) are historical.

> **Extended for the server driver (see ADR 0010 and ADR 0011).** Two elements join the model: `app-api` (`apps/api`, the Hono server; listed first, so no folder inside it can classify as a frontend element) and `fixtures` (`packages/fixtures`, the seed data both backends share). Their edges are listed in those ADRs.

Boundary enforcement uses **eslint-plugin-boundaries 7** with a single element model over the whole workspace and `default: "disallow"`: any edge not explicitly allowed is an error. Elements are derived from package names plus captured `{context, layer}` for `packages/*/src/*`, so intra-package layering (domain ← application ← infrastructure ← presentation) and cross-package edges come from one policy matrix. Cross-package allows are conditioned on the import specifier matching `@repo/**`, which kills relative `../../` traversal between packages. External (npm) bans fall out of the same matrix — `domain` has no allow beyond `@repo/shared-kernel`; apps may not import `ky`, `zod`, or `msw` directly.

Deep imports are already dead at three layers (TS `NodeNext` + explicit `exports` maps, Vite, `eslint-import-resolver-typescript`) — lint is the backstop and the only wall for `../../` traversal.

## Considered Options

- **eslint-plugin-boundaries (chosen)** — element capture + deny-by-default matrix expressive enough for both package and layer rules.
- **sheriff** — opinionated project structure that fights the pnpm-workspace layout.
- **eslint-plugin-import-x `no-restricted-paths`** — allow-list ergonomics poor at this scale; no element model.

## Consequences

The rule set is red-tested via the ESLint API (banned edges must fail, a control edge must pass), so the matrix can't silently rot. Risk: v7 is young with a single maintainer — pinned exact; v6.0.2 is the known-good fallback.
