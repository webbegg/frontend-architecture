import type { BookingSnapshot } from "../booking-snapshot.js";
import type { Reservation, ReservationId } from "../reservation.js";

// The single reservations port — both commands (create, cancel) and both
// queries (get, list) travel through it. Mirrors hotel-catalog's
// HotelRepository: infrastructure adapts it over @repo/api-client, the
// application use-cases delegate to it, tests swap it for a fake.
//
// `create` takes the frozen domain snapshot and returns the server-minted,
// confirmed reservation — the client never mints id / reference / createdAt
// (the server owns identity; ADR 0007). `cancel` carries only the reason; the
// server stamps `cancelledAt` and performs the confirmed→cancelled transition,
// handing back the authoritative cancelled reservation.
export interface ReservationRepository {
  create(snapshot: BookingSnapshot): Promise<Reservation>;
  list(): Promise<Reservation[]>;
  getById(id: ReservationId): Promise<Reservation>;
  cancel(id: ReservationId, reason: string): Promise<Reservation>;
}
