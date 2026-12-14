# Framework code lives in apps; packages are framework-free

**Status:** Accepted. Its stylesheet-parity bullet is superseded by [ADR 0009](./0009-parity-reframe-two-business-topology.md); [ADR 0010](./0010-domain-runs-server-side-three-drivers.md) widens `apps/` to every framework-bound driver.

The workspace was restructured (big-bang, branch `restructure/framework-code-into-apps`) so that **framework-dependent code lives inside the app that runs it**, and `packages/` holds only cleanly-shared, framework-free code. Three moves:

- **Framework code moved into the apps.** `ui-react`/`ui-vue` components → each app's private `apps/*/src/ui`; `hotel-catalog/presentation/{react,vue}` screens → each app's `apps/*/src/screens`; composition + framework mount (+ the DEV-only MSW dynamic import) → `apps/*/src/bootstrap`, leaving `main.{tsx,ts}` as thin entries.
- **The design system merged into one framework-free package.** `ui-contracts` + `ui-recipes` + `ui-theme` → a single `@repo/ui` with subpaths `./tokens`, `./recipes`, `./theme.css`. `./tokens` is named to avoid collision with `@repo/contracts` (wire schemas).
- **`hotel-catalog` became framework-free end to end.** Its `presentation/shared` was promoted to `presentation/` (the react/vue sub-splits are gone), and react/vue/@tanstack deps were dropped; `check-types` switched from `vue-tsc` to `tsc`.

## Considered Options

- **Framework code into apps (chosen)** — packages stay genuinely reusable and framework-agnostic; each app owns its own view layer, so React/Vue can diverge freely at the component layer while parity is held at the observable layer (shared recipes + e2e). The deny-by-default boundary model extends *into* the apps to keep the guarantee where framework code now concentrates.
- **Keep framework code in `packages/ui-react` / `ui-vue` / `presentation/{react,vue}`** — the pre-restructure layout. Framework packages masqueraded as "shared" while being single-consumer, and the presentation context carried react/vue/tanstack deps, muddying the framework-free bet the slice exists to prove.
- **Incremental, phased migration** — rejected in favour of one big-bang change; the tree is small enough that a single restructure with a green gate beats a sequence of partially-migrated states.

## Consequences

- **Boundaries extended into the apps.** The eslint-boundaries element model gains `app-ui`, `app-screens`, `app-bootstrap` (ordered before the generic `apps/*` catch-all), plus a flat `ui` and a promoted `presentation`. `app-ui` is a **blind kit** (→ `@repo/ui` + framework only); `app-screens` → app-ui + hotel-catalog `presentation`+`domain` + contracts + framework; `app-bootstrap` composes everything. hotel-catalog framework purity now falls out of deny-by-default for free (no layer carries a react/vue allow). This is the post-restructure form of ADR 0004 — see that ADR and issue #12 for the full policy matrix; 18 red/green boundary tests pass.
- **Parity is observable, not structural.** Each app's `src/ui` may differ in inventory and prop shapes. Visual parity is bound by shared `@repo/ui/recipes` (+ `theme.css`) — both app builds emit a byte-identical stylesheet — and behavioral parity by the `packages/e2e` suite. No matching-component-set test and no shared prop-contract types were built (issue #13). _(Superseded by ADR 0009: once the apps serve two businesses the byte-identical **full** stylesheet claim is retired and the shared e2e suite gives way to per-app e2e; design-system parity survives only for shared components, structurally.)_
- **Gate green on the restructure branch** — `check-types`, `lint`, `test` (incl. boundary tests), `build` all pass, and e2e smoke is 6/6 across both apps. The branch is unmerged; docs (this ADR + ARCHITECTURE.md) are updated to the new tree.
- A second app per framework would now share nothing at the component layer — deliberate: the apps are throwaway-scale parity proofs, not product seeds.
