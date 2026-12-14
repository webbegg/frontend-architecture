# Parity reframe: one shared domain, two businesses

**Status:** Accepted

Once React becomes the **backoffice reservations admin** and Vue the **customer booking app** (map issue #16), the two apps stop being mirror images of one screen set. They render different inventories over a *shared* framework-free middle (`@repo/reservations` + `@repo/ui` + `@repo/contracts` + `@repo/api-client`). This retires the app-level **parity** invariant the skeleton was built to prove and replaces it with a sharing invariant. It **supersedes the stance recorded in issue #13** (which accepted component-layer divergence but still leaned on a single shared e2e suite for behavioral parity) and narrows the parity consequence of ADR 0006.

What changes:

- **The byte-identical *full* stylesheet claim is retired.** It was never enforced by any test — no CSS diff exists in `packages/e2e`, `turbo.json`, or the scripts; ARCHITECTURE.md merely asserted it. With divergent component inventories (an admin reservations table the customer never renders, a customer create-flow the admin never renders) a byte-identical *full* stylesheet is no longer even possible.
- **Design-system parity survives, narrowed and structural.** The surviving claim is: *for any component both apps render, the CSS emitted by the shared `@repo/ui` recipe is identical* — held **structurally** by both apps importing the same `@repo/ui/recipes` + `theme.css`, not by a new gate. No CSS-diff test is introduced; per issue #13's precedent, we lean on the shared design system rather than inventing a structural check.
- **The single shared e2e suite is retired** in favor of **per-app e2e** (each app's own flows), plus the existing **deny-by-default boundary lint** (ADR 0004) for shape, plus the **dependency graph** for reuse. The shared-code thesis is proven by both apps depending on the shared packages and exercising the shared flows in their own e2e — not by a bespoke "did you import the shared package" gate, which would reintroduce exactly the structural parity check #13 chose against.

## Considered Options

- **Structural design-system parity + per-app e2e + boundary lint + dep-graph reuse (chosen)** — honest about what is actually enforced, adds no brittle new gates, and keeps the shared-code thesis legible through the dependency graph and green per-app flows.
- **Keep the byte-identical stylesheet claim / one shared e2e suite** — no longer coherent once the apps serve different businesses with different screens; the suite could only ever cover the shrinking intersection, and the stylesheet claim was already unenforced.
- **Add a new structural sharing gate** (assert both apps import `@repo/reservations`, or diff shared-component CSS) — rejected as brittle and low-value: an app that stopped sharing would collapse its own e2e flow, and the dependency graph already makes reuse visible. This is the structural check issue #13 deliberately declined.

## Consequences

- **This is a decision + docs ADR.** The physical teardown of the shared `packages/e2e` suite and the per-app e2e *implementation* were **not** done here — they belonged to issue #23 ("Per-app e2e + retire shared parity gate + docs sweep"), blocked until the two flows existed. _(Done in #23: the old smoke/errors/screenshots specs were deleted and `packages/e2e` now runs two app-scoped Playwright projects — `react-admin` and `vue-booking` — each pinned by `testMatch` to its own app.)_
- **The parity consequence of ADR 0006 is narrowed** — its "both app builds emit a byte-identical stylesheet" bullet is superseded by the structural, shared-components-only claim above (a pointer note is added to ADR 0006).
- **README is not the recording surface** — it remains stock `create-turbo` boilerplate with no parity section; the topology is documented in ARCHITECTURE.md and this ADR, not the README.
- **The sharing invariant replaces the parity invariant.** The skeleton's question was "can two frameworks render one screen set identically?"; the reframed question is "can two frameworks *and two businesses* share one framework-free domain?" — answered by boundary lint (shape), the dependency graph (reuse), and per-app e2e (behavior), not by cross-app sameness.
