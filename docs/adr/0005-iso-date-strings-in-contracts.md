# ISO date strings in contracts, never Date

**Status:** Accepted

All dates on the wire and in URLs are **ISO-8601 date strings** (`z.iso.date()`, `YYYY-MM-DD`) — `Date` objects never appear in contracts, domain types, or URL state. This deviates from the initial prompt's `z.coerce.date()` example deliberately.

- A calendar date ("check-in March 3rd") has no timezone; `Date` forces one and invites off-by-one-day bugs at every serialization boundary.
- Strings round-trip URL ↔ form ↔ wire with zero codec code.
- Lexicographic comparison orders ISO dates correctly, so `checkOut > checkIn` is a plain string comparison in the shared schema.
- Display formatting splits the string textually (`hotel-catalog/src/presentation/trip-context.ts`) — never routes through `Date`.

## Considered Options

- **ISO strings (chosen)** — no timezone semantics, trivial round-trip, correct ordering for free.
- **`z.coerce.date()`** — prompt's example; hands every consumer a timezone problem and serializes as full ISO timestamps in JSON.
- **Temporal.PlainDate** — semantically ideal, but adds a polyfill dependency to every package for a slice that only compares and displays.

## Consequences

Anything doing real date arithmetic later (nights count, availability windows) must parse deliberately at that point — which is exactly where timezone decisions belong.
