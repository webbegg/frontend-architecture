# Shared seed fixtures live in `@repo/fixtures`

**Status:** Accepted

The MSW mock and the real server (ADR 0010) must start from the same hotels and reservations, or the two backends drift. The fixtures used to live inside `@repo/mock-api`, which neither the server's composition root (`app-api`) nor `infrastructure` may import (ADR 0004, ADR 0010). They needed a home both backends can legally reach (issue #33).

**Decision: a new leaf package, `@repo/fixtures`, holding DTO-shaped constants.**

- **Where:** `packages/fixtures`, a deny-by-default element that depends on `@repo/contracts` only (plus `zod` for the schema types). Exports `./hotels` (`hotelDetails: HotelDetailDto[]`) and `./reservations` (`seedReservations: ReservationDto[]`).
- **Shape:** raw DTOs, each parsed by its contract schema at module load, so importing the fixtures proves they honor the contract. DTO is the only shape both backends share: the mock is DTO-native, and the server already owns the DTO to domain mapping in each context's `infrastructure`.
- **Who maps:** nobody new. The server's composition root runs `hotelDetails.map(detailDtoToHotelDetails)` and `seedReservations.map(toDomainReservation)` and hands the result to the in-memory adapters.
- **Dedup:** `mock-api` re-consumes `@repo/fixtures` instead of keeping a copy, so parity is structural. It keeps `toHotelSummary`, the detail to summary projection, as view logic.
- **Edges:** `fixtures → contracts`, `fixtures → zod`, `mock-api → fixtures`, `app-api → fixtures`. `infrastructure → fixtures` stays denied: adapters take injected seed.

## Considered Options

- **`@repo/fixtures` leaf package (chosen):** the name matches the job, and both backends reach it without new couplings.
- **A `@repo/contracts/fixtures` subpath:** mixes schemas with sample instances in the package every layer depends on.
- **An `app-api → @repo/mock-api/fixtures` edge:** couples the server to MSW, the smell this decision exists to remove.
- **Domain-shaped fixtures:** would depend on every context's domain and be unusable by the mock.

## Consequences

- Changing a fixture changes both backends at once; the e2e suites (MSW) and the server tests (`apps/api`) both see it.
- Plain constants are safe to share because every consumer copies them into its own store.
- Test files stay sanctioned consumers of the fixtures (they are outside the boundary matrix), which is how the in-memory adapter tests seed themselves.
