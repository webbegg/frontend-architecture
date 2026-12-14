# Security policy

## Supported versions

This is a reference architecture, not a deployed product. Fixes land on `main` and ship in the next minor release; only the latest release is supported.

| Version        | Supported |
| -------------- | --------- |
| 0.4.x (latest) | Yes       |
| < 0.4          | No        |

From 1.0.0 on, the latest minor of the current major line is supported.

## Reporting a vulnerability

Please report privately through GitHub: open the repository's **Security** tab and choose **Report a vulnerability**. Do not open a public issue for a security problem.

Include the affected package or app, the version or commit, and steps to reproduce. You can expect a first reply within a week. Once a fix is released, the advisory is published with credit, unless you ask otherwise.

## Scope

- In scope: the code in this repository, including `apps/api` and the boundary rules in `@repo/eslint-config`.
- Out of scope: the live demo's data. It is fictional seed data held by a mock service worker in your own browser tab, and it resets on reload.
- Vulnerabilities in dependencies are tracked through Renovate updates. Report them upstream; open an issue here only if this repository uses the affected code path.
