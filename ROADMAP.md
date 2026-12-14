# Roadmap

Where this reference architecture is going, up to 1.0.0. Each version links to its GitHub
milestone, which lists the deliverables and when the version counts as done. The current
release is 0.4.0 (see the [CHANGELOG](./CHANGELOG.md)).

## What 1.0 means

A complete, stable reference architecture:

- the domain runs on all three drivers: MSW in the browser, in-memory, and a Hono server;
- a live demo, linked from the README;
- the import boundary rules and the `@repo/contracts` wire schemas declared stable, so breaking
  either is a major version.

Not in 1.0: npm packages. The workspace packages stay private; this repository is the product.

## Versions

| Version | Theme |
|---|---|
| [0.1.0](https://github.com/webbegg/frontend-architecture/milestone/1) | **Baseline.** The repository matches the issue tracker, a CHANGELOG and a first tag |
| [0.2.0](https://github.com/webbegg/frontend-architecture/milestone/2) | **Three drivers.** Both apps against a live Hono backend, with the e2e suite still green on MSW |
| [0.3.0](https://github.com/webbegg/frontend-architecture/milestone/3) | **UI vocabulary.** daisyUI prototyped in both frameworks and not adopted ([ADR 0012](./docs/adr/0012-tailwind-variants-recipes-stay-daisyui-not-adopted.md)) |
| [0.4.0](https://github.com/webbegg/frontend-architecture/milestone/4) | **Live demo and hardening.** [A deployed demo](https://webbegg.github.io/frontend-architecture/), component tests, dependency updates, policies and required checks |
| [1.0.0](https://github.com/webbegg/frontend-architecture/milestone/5) | **Stable.** Boundaries and contracts frozen, a tagged release |

The roadmap changes as the project does; the milestones are the source of truth for what is in
each version.
