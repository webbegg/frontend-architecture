import type { Brand } from "@repo/shared-kernel";

import type { BookingSnapshot } from "./booking-snapshot.js";
import { ReservationError } from "./errors.js";

// The opaque, system-facing identity — the admin's lookup key. Mirrors
// HotelId: branded, no format constraint, readable slugs in fixtures.
export type ReservationId = Brand<string, "ReservationId">;

// The human-facing booking reference the guest quotes ("BK-LIS-001"). Branded
// so it can't be swapped for an id; a DISPLAY value carried on the reservation,
// never the lookup key.
export type ReservationReference = Brand<string, "ReservationReference">;

export function toReservationId(value: string): ReservationId {
  return value as ReservationId;
}

export function toReservationReference(value: string): ReservationReference {
  return value as ReservationReference;
}

// The whole state machine: creation lands in `confirmed`; the admin cancel is
// the single edge; `cancelled` is terminal.
export const RESERVATION_STATUSES = ["confirmed", "cancelled"] as const;
export type ReservationStatus = (typeof RESERVATION_STATUSES)[number];

// Recorded when the admin cancels — what a cancelled reservation carries that a
// confirmed one does not.
export interface Cancellation {
  reason: string;
  cancelledAt: string; // ISO-8601 timestamp
}

export interface Reservation {
  id: ReservationId;
  reference: ReservationReference;
  status: ReservationStatus;
  snapshot: BookingSnapshot;
  createdAt: string; // ISO-8601 timestamp
  cancellation: Cancellation | null; // null while confirmed
}

// Impurity — the id, reference, and timestamp — is injected as plain data, so
// the domain never reaches for a clock or a generator and every rule is a pure
// input→output. The application/write-path layer mints these (a Clock and a
// reference generator) before calling in.
export interface CreateReservationInput {
  id: ReservationId;
  reference: ReservationReference;
  snapshot: BookingSnapshot;
  createdAt: string;
}

export function createReservation(input: CreateReservationInput): Reservation {
  return {
    id: input.id,
    reference: input.reference,
    status: "confirmed",
    snapshot: input.snapshot,
    createdAt: input.createdAt,
    cancellation: null,
  };
}

// The cancellation policy governing admin cancels: only a `confirmed`
// reservation may be cancelled. Exposed separately so callers can check before
// acting without a try/catch. No time cutoff in this slice — a deadline rule
// would slot in here without reshaping callers.
export function canCancel(reservation: Reservation): boolean {
  return reservation.status === "confirmed";
}

export interface CancelInput {
  reason: string;
  cancelledAt: string; // ISO-8601 timestamp
}

export function cancel(
  reservation: Reservation,
  input: CancelInput,
): Reservation {
  if (!canCancel(reservation)) {
    throw new ReservationError(
      `Cannot cancel reservation ${reservation.id}: status is ${reservation.status}`,
    );
  }
  return {
    ...reservation,
    status: "cancelled",
    cancellation: { reason: input.reason, cancelledAt: input.cancelledAt },
  };
}
