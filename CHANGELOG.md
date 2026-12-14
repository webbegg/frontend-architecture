# Changelog

All notable changes to this project are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses
[semantic versioning](https://semver.org) from 0.1.0 on. The road to 1.0 is in
[ROADMAP.md](./ROADMAP.md).

## [Unreleased]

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

[Unreleased]: https://github.com/webbegg/frontend-architecture/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/webbegg/frontend-architecture/releases/tag/v0.1.0
