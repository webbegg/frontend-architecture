# Changelog

All notable changes to this project are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses
[semantic versioning](https://semver.org) from 0.1.0 on. The road to 1.0 is in
[ROADMAP.md](./ROADMAP.md).

## [Unreleased]

## [0.4.0] - 2026-12-14

Live demo and hardening: a deployed demo, component tests, dependency updates,
project policies, and required checks.

### Added

- Component tests in both apps (Vitest, Testing Library, jsdom): 58 in
  `react-booking` and 76 in `vue-booking`, covering the `ui` kits and every
  screen. Screens get fakes through the same seams the composition roots use
  (`ReservationsProvider`; `hotelCatalogKey` and `reservationsKey`). They run
  in `pnpm test`, now 315 tests.
- A live demo on GitHub Pages:
  <https://webbegg.github.io/frontend-architecture/>. Both apps are built with
  MSW inside (`pnpm build:demo`, `VITE_DEMO=1`) under the Pages base path,
  with a landing page and a deep-link fallback. `pnpm test:e2e:demo` tests the
  demo build in CI, and every push to `main` redeploys it.
- A status line on every ADR, checked in CI by `pnpm check:adrs`. ADRs 0003,
  0004 and 0006 now say which later ADRs extend or supersede them.
- `SECURITY.md` (supported versions, private reporting), `CONTRIBUTING.md`, and
  a Renovate configuration (weekly grouped updates, a 3-day release age).

### Changed

- `main` requires a pull request with both CI checks green (lint, types, unit
  tests including `apps/api`, build; and the three e2e suites). Force-pushes
  and deletion are blocked.
- The `turbo/no-undeclared-env-vars` lint rule no longer flags Vite's built-in
  `import.meta.env` keys (`BASE_URL`, `DEV`, ...).

## [0.3.0] - 2026-12-14

UI vocabulary: daisyUI was prototyped in both frameworks, measured, and not
adopted.

### Added

- [ADR 0012](./docs/adr/0012-tailwind-variants-recipes-stay-daisyui-not-adopted.md):
  the `tailwind-variants` recipes stay the UI vocabulary and daisyUI is not
  adopted (#39, map #34). The measured evidence from the Button prototypes in both
  apps (#37, #38) is kept in `docs/prototypes/daisyui-button/`.

### Removed

- daisyUI and its mapped theme in `@repo/ui` (added in 0.1.0, #36). Each app's
  CSS is back to about 4.4 KB gzipped.

## [0.2.0] - 2026-12-14

Three drivers: `pnpm dev` runs both apps on the Hono server and the real domain.

### Changed

- **`pnpm dev` uses the real server.** Each Vite dev server proxies `/api` to
  `apps/api` (`PORT`, default 8787), so a booking made in the Vue app shows up
  in the React admin. The apps keep their relative `baseUrl` (#31, decided in #28).
- **MSW is opt-in in dev.** The browser worker starts only with
  `VITE_USE_MOCK=1`; `?mock=` failure states need it.

### Added

- `pnpm test:e2e:hono`: the 5 Playwright flows against live Hono servers, one
  fresh server per app. CI runs the e2e flows on MSW and on Hono (#32).

## [0.1.0] - 2026-12-14

The first tagged release: two frontends and a server over one framework-free
domain.

### Added

- **Server driver.** `apps/api` runs the shared domain on [Hono](https://hono.dev):
  the 6 endpoints of the mock backend, validated by the `@repo/contracts`
  schemas, over in-memory repositories that run the real reservation state
  machine ([ADR 0010](./docs/adr/0010-domain-runs-server-side-three-drivers.md), #29, #30).
- **Shared seed data.** `@repo/fixtures` holds the hotels and reservations that
  both the MSW mock and the server start from ([ADR 0011](./docs/adr/0011-shared-seed-fixtures-in-repo-fixtures.md), #33).
- **daisyUI theme plumbing.** `@repo/ui`'s `theme.css` maps a single daisyUI
  theme onto the existing tokens, so light and dark follow one switch (#36). No
  component uses it yet.
- Boundary rules for the new `app-api` and `fixtures` elements, with red tests
  for every denied edge.
- A release workflow that turns a `v*` tag into a GitHub release from this file.

### Before 0.1.0

Untagged work from July 2026, now part of this release:

- Walking skeleton: the hotel-catalog read path in React and Vue (#10).
- Framework code moved into the apps, one merged framework-free `@repo/ui` (#11, ADR 0006).
- Reservations: the React backoffice admin and the Vue customer booking flow over one
  shared domain (map #16, ADRs 0007 to 0009).
- Public README, screenshots, MIT license and CI.

[Unreleased]: https://github.com/webbegg/frontend-architecture/compare/v0.4.0...HEAD
[0.4.0]: https://github.com/webbegg/frontend-architecture/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/webbegg/frontend-architecture/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/webbegg/frontend-architecture/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/webbegg/frontend-architecture/releases/tag/v0.1.0
