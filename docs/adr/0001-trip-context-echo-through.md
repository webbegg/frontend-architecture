# Trip Context is echoed, not enforced

**Status:** Accepted

The walking-skeleton slice is catalog-only — no availability context — yet the mandated search route carries check-in, check-out, adults, children, and rooms. We decided these Trip Context fields are **validated and echoed through** (shared Zod schema, URL state, criteria summary display) but do **no filtering**: catalog search matches on destination alone. This keeps the mandated route contract and the shared-schema bet fully exercised without smuggling availability semantics into the catalog.

## Considered Options

- **Echo-through (chosen)** — zero fake domain logic; fields are inert trip context awaiting the availability context.
- **Capacity filtering** — occupancy filtering against `RoomType.maxOccupancy` is genuine catalog knowledge, but the party-fitting logic proves no architectural bet and was deferred.
- **Omit dates/occupancy** — contradicts the route-parameter mandate and shrinks the shared-schema surface the slice exists to prove.

## Consequences

Searching with different dates never changes results — surprising to anyone expecting booking-site behavior, deliberate here. When the availability context lands, it consumes the already-carried Trip Context without a route or schema change.
