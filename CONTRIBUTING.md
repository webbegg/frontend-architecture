# Contributing

Thanks for your interest. This repository is a reference architecture, so changes are judged by whether they keep the architecture clear, not only by whether they work. Read [`ARCHITECTURE.md`](./ARCHITECTURE.md) and skim the [ADRs](./docs/adr) first.

## Setup

- Node 22.13 or later, and pnpm 11 (`corepack enable` picks the version in `package.json`).
- `pnpm install`, then `pnpm dev` runs the Hono server and both apps. `VITE_USE_MOCK=1 pnpm dev` uses the MSW mock instead.

## Before you open a pull request

Run what CI runs:

```sh
pnpm lint          # includes the architecture boundary rules
pnpm check-types
pnpm test
pnpm build
pnpm check:adrs
pnpm test:e2e      # needs a Playwright browser; see the README
pnpm test:e2e:demo # the Pages demo build
```

Every pull request needs both CI checks green before it can merge into `main`.

## Ground rules

- **Boundaries are deny by default** ([ADR 0004](./docs/adr/0004-deny-by-default-boundaries.md)). If lint rejects an import, the import is usually wrong. A new allowed edge is a design change: add it to `packages/eslint-config/boundaries.js` together with a test in `boundaries.test.mjs` and an ADR.
- **Framework code lives in `apps/`**, and `packages/` stays framework-free ([ADR 0006](./docs/adr/0006-framework-code-into-apps.md)).
- **Dependency versions live in the pnpm catalog** (`pnpm-workspace.yaml`). Reference them as `catalog:` (or `catalog:react` / `catalog:vue`) instead of a version range.
- **Tests first** for domain and application code. A bug fix comes with a test that failed before the fix.
- **Contracts change deliberately.** Changing a schema in `@repo/contracts` changes the wire format for both apps, the mock and the server.

## Decisions

A decision that changes the architecture gets an ADR in `docs/adr/`: the next free number, a title that states the decision, and a status line under the title (`**Status:** Proposed`, `Accepted`, `Deprecated` or `Superseded`, plus what it amends or replaces). `pnpm check:adrs` enforces the status line. When a new ADR changes an older one, update the older one's status too.

## Commits and pull requests

- Work on a branch and open a pull request against `main`. Pull requests are squash-merged.
- Commit and pull request titles use a type prefix: `feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `chore:`.
- Add a line under `## [Unreleased]` in [`CHANGELOG.md`](./CHANGELOG.md) for anything a user of the repository would notice.

## Releases

A release is a pull request that bumps the root `version` and turns the Unreleased section into a dated one. After it merges, an annotated `vX.Y.Z` tag triggers the release workflow, which publishes the GitHub release from the CHANGELOG. The live demo redeploys on every push to `main`.

## Security

Please report vulnerabilities privately, as described in [`SECURITY.md`](./SECURITY.md).
