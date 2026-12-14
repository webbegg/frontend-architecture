# Reservations freeze a booking snapshot; the admin never joins live catalog

**Status:** Accepted

A **Reservation** captures a **Booking Snapshot** at creation: denormalized *display copies* of the hotel (name, city, country) and room type (name, bed config), the Trip Context, the Lead Guest, and the Price Per Night. The hotel/room ids ride along as **provenance only** — a deep-link back to the catalog *if it still exists* — never as the render source. The backoffice admin reads the snapshot and **never joins the live `hotel-catalog`** to display a reservation.

- A reservation is a record of *what was booked*, which must stay stable even after the catalog changes a name, re-prices a room, or drops a hotel entirely. Joining live catalog at read time would let history mutate under the admin.
- It keeps the two contexts decoupled at runtime *and* at the type level: the `reservations` domain defines its **own** branded `HotelId`/`RoomTypeId` and imports nothing from `hotel-catalog`. This isn't only a preference — the deny-by-default boundary matrix (ADR 0004) forbids one context's `domain` from importing another's, so the frozen copy is the *only* legal shape.
- The snapshot is deliberately **not** the whole `Hotel`/`RoomType` (no star rating, amenities, images, description). It carries only the fields the confirmation and admin views actually render; freezing more is dead weight and re-couples the snapshot to catalog shape changes.

Freezing the Trip Context into the snapshot is what finally made it a genuinely *shared* value object, so **`TripContext` was promoted to `@repo/shared-kernel`** and `hotel-catalog`'s `SearchCriteria` recomposed as `TripContext & { destination }` — the reuse the original Trip Context glossary entry anticipated.

## Considered Options

- **Frozen denormalized snapshot (chosen)** — history is immutable, contexts stay decoupled, boundary-legal by construction.
- **Store ids only, join live catalog on read** — smaller reservation, but the admin view would mutate as the catalog changes and would break outright when a hotel is removed; also illegal across the domain boundary.
- **Freeze the entire Hotel + RoomType** — over-captures, re-couples the snapshot to every catalog field change, and bloats every stored reservation.

## Consequences

The snapshot must carry every field a reservation view shows — when the admin UI needs a new field (surfaced when the admin screen is prototyped), it is added to the snapshot *and* to the write path that fills it, not fetched from catalog. The customer create-flow is responsible for assembling a faithful snapshot at booking time. Reservation and catalog can now be versioned and deployed independently without a shared read model.
