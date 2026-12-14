# Reservations freeze a nightly price; the stay total is derived; no pricing context

**Status:** Accepted

A Booking Snapshot carries a **Price Per Night** as `Money` (integer minor units + a `Currency` union, `EUR` only). It is frozen at booking as the **single source of truth for price**. The reservation does **not** store a stay total — **Stay Total** is *derived* (`pricePerNight × stayNights`) by a pure domain function, and **Stay Nights** is *derived* from the snapshot's Trip Context dates. No pricing/availability/rate-plan context is built.

This reverses the walking-skeleton instinct to omit price entirely. A booking with no price is not a booking — "what will I pay" is exactly what a confirmation screen and an admin detail exist to show. The distinction that keeps this honest:

- Building a **pricing context** — rate plans, availability-driven quotes, tax/fee computation — stays **out of scope**.
- **Freezing the price the guest agreed to** is just another frozen display value, no different from freezing `hotelName`. The domain *holds* it; it does not *compute* it. This does not violate ADR 0001's "no fake domain logic" — that rule bans inventing *filtering/business* logic, not carrying a captured value.

Nightly (not a single total) because it is what a guest expects to see (`€120/night × 4 nights`). Deriving the total rather than freezing both keeps a single source of truth — `pricePerNight` plus the dates already in the snapshot — so the breakdown can never drift from the total. It also gives the framework-free domain real, testable behavior (`stayNights`, `stayTotal`) instead of pure data-holding, which is what makes a `/tdd` domain layer worth having.

Stay Nights parses the ISO dates deliberately and timezone-free at this one point — the "real date arithmetic later" ADR 0005 explicitly defers to.

## Considered Options

- **Freeze `pricePerNight`, derive nights + total (chosen)** — a real price, single source of truth, honest domain behavior, no invented pricing machinery.
- **No price at all** — architecturally tidy but not a booking system; the confirmation and admin views have nothing to show.
- **Freeze both `pricePerNight` and a stored `totalPrice`** — the total the guest agreed to is stored verbatim, but the two can silently disagree and there is no rate-plan reason (discounts, taxes) for them to differ in this slice.
- **Build a pricing context** — out of scope; no availability or rate-plan source of truth exists to make a computed price trustworthy.

## Consequences

The nightly rate has **no source in the catalog** (`RoomType` carries no rate, by design). So `pricePerNight` is an **input** the customer create-flow supplies from a mock/fixture quote — *where that number originates on the write path* is a deferred question for the contracts/mock-api and Vue-flow tickets, not the domain. If a real pricing context ever lands, it supplies the frozen rate then, with genuine provenance; a stored total, taxes, or fees would be added at that point, not now.
