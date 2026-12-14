# ky with a typed error taxonomy

**Status:** Accepted

The shared API client (`@repo/api-client`) is built on **ky 2** rather than ofetch or hand-rolled fetch. ky 2's native Standard-Schema support (`.json(schema)`) puts Zod validation at the HTTP edge with no adapter code, and its typed error classes (`HTTPError` with pre-parsed `.data`, `SchemaValidationError`, `TimeoutError`, `NetworkError`) map 1:1 onto our public `ApiError` union via `toApiError`:

```ts
type ApiError =
  | { kind: "http"; status: number; body: unknown }
  | { kind: "validation"; issues: ... }   // 2xx but DTO contract broken
  | { kind: "timeout" }
  | { kind: "network"; cause: unknown };
```

`retry: 0` is set on the ky instance: TanStack Query owns retries, and stacking retry layers multiplies request counts unpredictably.

## Considered Options

- **ky (chosen)** — native schema validation, typed errors, tiny surface.
- **ofetch** — auto-parsing conveniences but weaker error typing; validation would need a wrapper anyway.
- **Raw fetch wrapper** — full control, but reimplements exactly the parts ky already types correctly.

## Consequences

Consumers never see a raw ky error: query functions normalize through `toApiError`, so every query error **is** an `ApiError` and UI error states branch on `kind`/`status` only. Swapping the HTTP library later means reimplementing `createHotelCatalogApi` + `toApiError` behind the same union.
