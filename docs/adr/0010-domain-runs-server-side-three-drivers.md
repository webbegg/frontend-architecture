# The domain runs server-side: three drivers

**Status:** Accepted

Until now the shared domain only ran in the browser, and the backend was MSW, which by design is blind to the domain (ADR 0003, ADR 0004) and re-states its rules. The claim that `packages/*` is framework-free is only proven once a non-browser framework drives the same code. So the domain also runs on a server: **Hono in `apps/api`** is a third driver beside the React and Vue apps (issues #25, #26).

Four decisions:

1. **Placement: `apps/api`.** Hono is an HTTP framework, so by ADR 0006 it cannot live in `packages/`. `apps/` is reframed from "Vite frontends" to "framework-bound drivers": each folder binds one framework to the shared middle.
2. **Server adapters live in each context's `infrastructure`**, beside the HTTP adapters (`in-memory-reservation-repository.ts`, `in-memory-hotel-repository.ts`). They are framework-free (a `Map` plus domain types), which is what `packages/` is for, and the existing `infrastructure` edges already allow them. `apps/api` stays a thin Hono shell. The adapters take injected domain seed instead of importing fixtures (infrastructure has no edge to seed data).
3. **One flat `app-api` boundary element.** Allowed: `domain`, `application`, `infrastructure` (to construct the adapters, like `app-bootstrap`), `contracts`, `fixtures`, `shared-kernel`, and the external `hono`, `hono/*`, `@hono/node-server`. Denied: `api-client` (the server is the origin, not a client), `mock-api`, `ui`, `presentation`, and `zod` (requests are validated by calling the contract schemas, so the contracts stay the single wire truth).
4. **Frameworks are swappable drivers.** React, Vue and Hono each bind to one `apps/*` folder; no package imports a framework. Swapping Hono for another server, or React for another UI library, rewrites one folder and no package. Deny-by-default lint enforces this, so it is a checked property, not a convention.

## Considered Options

- **`apps/api` with adapters in `infrastructure` (chosen):** the domain, its ports and its adapters stay framework-free; the app is only routing and composition.
- **Adapters inside `apps/api`:** keeps server code together, but puts framework-free code in a framework folder and hides it from the contexts that own the ports.
- **A `packages/server` package:** breaks ADR 0006 (frameworks live in apps) and needs a Hono allow in a package.

## Consequences

- The real state machine now runs behind HTTP. Where the mock is lenient, the server is strict, and tests pin both behaviours:
  - cancelling an already-cancelled reservation returns the domain's `ReservationError` as `internal`/500, while the mock returns the reservation unchanged;
  - hotel search validates the query with the contract's `searchCriteriaSchema` (all six fields, a trimmed destination), so an incomplete query is `internal`/500, while the mock filters on the raw `destination` and ignores the rest. The apps always send the full query, so they see no difference.
- The error taxonomy stays closed at `not_found | internal`, so malformed request bodies are 500s, as in the mock. A truthful 4xx is a contract change for later.
- No CORS: the frontends will reach the server through a Vite dev proxy on same-origin `/api` (decided in #28, wired in #31), so there is no cross-origin request to allow.
- The boundary matrix (`packages/eslint-config/boundaries.js`) gains the `app-api` element, with red tests for every denied edge and a green control.
- MSW stays: tests and the `?mock=` failure scenarios keep using it.
