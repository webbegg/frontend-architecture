import type { BookingSnapshotDto } from "@repo/contracts/reservation/booking-snapshot";
import type { CancellationDto } from "@repo/contracts/reservation/reservation";
import type { ReservationDto } from "@repo/contracts/reservation/reservation";
import type { TripContext } from "@repo/shared-kernel";

import {
  toEmailAddress,
  toHotelId,
  toReservationId,
  toReservationReference,
  toRoomTypeId,
  type BookingSnapshot,
  type Cancellation,
  type LeadGuest,
  type Money,
  type Reservation,
} from "../domain/index.js";

// The anti-corruption layer between the reservations domain and its wire
// contracts. The boundary matrix (ADR 0004) makes `infrastructure` the ONE
// layer allowed to see both — `contracts` and `domain` never import each other
// (§5) — so DTO↔domain translation lives here and nowhere else. Every field is
// copied explicitly: the branded domain ids come off as plain wire strings and
// the wire strings are re-branded on the way in, which is the "real work" the
// two deliberately-distinct shapes exist to force through a tested seam.

// ─── DTO → domain (reading a reservation off the wire) ──────────────────────

function toDomainMoney(dto: BookingSnapshotDto["pricePerNight"]): Money {
  return { amountMinorUnits: dto.amountMinorUnits, currency: dto.currency };
}

function toDomainLeadGuest(dto: BookingSnapshotDto["leadGuest"]): LeadGuest {
  return {
    fullName: dto.fullName,
    email: toEmailAddress(dto.email),
    phone: dto.phone,
  };
}

function toDomainTripContext(
  dto: BookingSnapshotDto["tripContext"],
): TripContext {
  return {
    checkIn: dto.checkIn,
    checkOut: dto.checkOut,
    adults: dto.adults,
    children: dto.children,
    rooms: dto.rooms,
  };
}

export function toDomainSnapshot(dto: BookingSnapshotDto): BookingSnapshot {
  return {
    hotelId: toHotelId(dto.hotelId),
    hotelName: dto.hotelName,
    hotelLocation: {
      city: dto.hotelLocation.city,
      country: dto.hotelLocation.country,
    },
    roomTypeId: toRoomTypeId(dto.roomTypeId),
    roomTypeName: dto.roomTypeName,
    bedConfig: dto.bedConfig,
    tripContext: toDomainTripContext(dto.tripContext),
    leadGuest: toDomainLeadGuest(dto.leadGuest),
    pricePerNight: toDomainMoney(dto.pricePerNight),
  };
}

function toDomainCancellation(dto: CancellationDto): Cancellation {
  return { reason: dto.reason, cancelledAt: dto.cancelledAt };
}

export function toDomainReservation(dto: ReservationDto): Reservation {
  return {
    id: toReservationId(dto.id),
    reference: toReservationReference(dto.reference),
    status: dto.status,
    snapshot: toDomainSnapshot(dto.snapshot),
    createdAt: dto.createdAt,
    cancellation: dto.cancellation
      ? toDomainCancellation(dto.cancellation)
      : null,
  };
}

// ─── domain → DTO (putting a reservation on the wire) ───────────────────────

export function toSnapshotDto(snapshot: BookingSnapshot): BookingSnapshotDto {
  return {
    hotelId: snapshot.hotelId,
    hotelName: snapshot.hotelName,
    hotelLocation: {
      city: snapshot.hotelLocation.city,
      country: snapshot.hotelLocation.country,
    },
    roomTypeId: snapshot.roomTypeId,
    roomTypeName: snapshot.roomTypeName,
    bedConfig: snapshot.bedConfig,
    tripContext: {
      checkIn: snapshot.tripContext.checkIn,
      checkOut: snapshot.tripContext.checkOut,
      adults: snapshot.tripContext.adults,
      children: snapshot.tripContext.children,
      rooms: snapshot.tripContext.rooms,
    },
    leadGuest: {
      fullName: snapshot.leadGuest.fullName,
      email: snapshot.leadGuest.email,
      phone: snapshot.leadGuest.phone,
    },
    pricePerNight: {
      amountMinorUnits: snapshot.pricePerNight.amountMinorUnits,
      currency: snapshot.pricePerNight.currency,
    },
  };
}

export function toReservationDto(reservation: Reservation): ReservationDto {
  return {
    id: reservation.id,
    reference: reservation.reference,
    status: reservation.status,
    snapshot: toSnapshotDto(reservation.snapshot),
    createdAt: reservation.createdAt,
    cancellation: reservation.cancellation
      ? {
          reason: reservation.cancellation.reason,
          cancelledAt: reservation.cancellation.cancelledAt,
        }
      : null,
  };
}
