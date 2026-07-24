import type { BookingSnapshot } from "../domain/booking-snapshot.js";
import type { ReservationRepository } from "../domain/repositories/reservation-repository.js";
import type { Reservation, ReservationId } from "../domain/reservation.js";

// Thin, framework-free use-cases over the ReservationRepository port — the two
// commands and two queries the map's thesis names: CreateReservation drives the
// Vue customer, CancelReservation the React admin, both over one state machine.
// Each is a one-liner delegating to the port — the domain owns the rules, the
// port owns the transport, the application just names the verbs both apps
// invoke. Mirrors hotel-catalog's use-case factories.

export type CreateReservation = (
  snapshot: BookingSnapshot,
) => Promise<Reservation>;

export function createCreateReservation(
  repository: ReservationRepository,
): CreateReservation {
  return (snapshot) => repository.create(snapshot);
}

export type ListReservations = () => Promise<Reservation[]>;

export function createListReservations(
  repository: ReservationRepository,
): ListReservations {
  return () => repository.list();
}

export type GetReservation = (id: ReservationId) => Promise<Reservation>;

export function createGetReservation(
  repository: ReservationRepository,
): GetReservation {
  return (id) => repository.getById(id);
}

export type CancelReservation = (
  id: ReservationId,
  reason: string,
) => Promise<Reservation>;

export function createCancelReservation(
  repository: ReservationRepository,
): CancelReservation {
  return (id, reason) => repository.cancel(id, reason);
}

export interface ReservationUseCases {
  createReservation: CreateReservation;
  listReservations: ListReservations;
  getReservation: GetReservation;
  cancelReservation: CancelReservation;
}
