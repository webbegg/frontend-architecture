import type { BookingSnapshot } from "../domain/booking-snapshot.js";
import type { ReservationRepository } from "../domain/repositories/reservation-repository.js";
import {
  cancel,
  createReservation,
  toReservationId,
  toReservationReference,
  type Reservation,
  type ReservationId,
} from "../domain/reservation.js";

// A lookup miss, distinct from the domain's ReservationError (an illegal
// transition). The HTTP layer maps this one to 404 and everything else to 500.
export class ReservationNotFoundError extends Error {
  readonly id: string;

  constructor(id: string) {
    super(`No reservation with id "${id}"`);
    this.name = "ReservationNotFoundError";
    this.id = id;
  }
}

export interface InMemoryReservationRepositoryOptions {
  // Injected so callers can assert deterministic timestamps.
  now?: () => string;
}

// The server-side adapter: the same port the HTTP adapter implements, but here
// the REAL domain runs. `create` goes through `createReservation`, `cancel`
// through the `cancel`/`canCancel` state machine, so cancelling an
// already-cancelled reservation throws ReservationError instead of the mock's
// idempotent 200 (ADR 0010).
//
// The seed is injected as domain objects: infrastructure may not import
// @repo/fixtures, so the composition root maps the DTOs and hands them in.
export function createInMemoryReservationRepository(
  seed: readonly Reservation[],
  {
    now = () => new Date().toISOString(),
  }: InMemoryReservationRepositoryOptions = {},
): ReservationRepository {
  const store = new Map<ReservationId, Reservation>(seed.map((r) => [r.id, r]));
  // Server-minted identity, the same `res-NNN` / `BK-NNN` scheme as the mock
  // (ADR 0007); the sequence continues past the seed so ids never collide.
  let sequence = store.size;

  function find(id: ReservationId): Reservation {
    const reservation = store.get(id);
    if (!reservation) throw new ReservationNotFoundError(id);
    return reservation;
  }

  return {
    async create(snapshot: BookingSnapshot) {
      let seq: string;
      do {
        sequence += 1;
        seq = String(sequence).padStart(3, "0");
      } while (store.has(toReservationId(`res-${seq}`)));
      const reservation = createReservation({
        id: toReservationId(`res-${seq}`),
        reference: toReservationReference(`BK-${seq}`),
        snapshot,
        createdAt: now(),
      });
      store.set(reservation.id, reservation);
      return reservation;
    },

    async list() {
      return [...store.values()];
    },

    async getById(id) {
      return find(id);
    },

    async cancel(id, reason) {
      const cancelled = cancel(find(id), { reason, cancelledAt: now() });
      store.set(id, cancelled);
      return cancelled;
    },
  };
}
