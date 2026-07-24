import { reservationDtoSchema } from "@repo/contracts/reservation/reservation";
import type { TripContext } from "@repo/shared-kernel";
import { describe, expect, it } from "vitest";

import {
  cancel,
  createReservation,
  toEmailAddress,
  toHotelId,
  toReservationId,
  toReservationReference,
  toRoomTypeId,
  type BookingSnapshot,
  type Reservation,
} from "../domain/index.js";
import {
  toDomainReservation,
  toReservationDto,
} from "./reservation-mapper.js";

const tripContext: TripContext = {
  checkIn: "2026-08-10",
  checkOut: "2026-08-14",
  adults: 2,
  children: 0,
  rooms: 1,
};

const snapshot: BookingSnapshot = {
  hotelId: toHotelId("belem-riverside"),
  hotelName: "Belém Riverside",
  hotelLocation: { city: "Lisbon", country: "Portugal" },
  roomTypeId: toRoomTypeId("belem-riverside-river-suite"),
  roomTypeName: "River Suite",
  bedConfig: "1 king + 1 sofa bed",
  tripContext,
  leadGuest: {
    fullName: "Ana Ferreira",
    email: toEmailAddress("ana@example.com"),
    phone: "+351 912 345 678",
  },
  pricePerNight: { amountMinorUnits: 24000, currency: "EUR" },
};

const confirmed: Reservation = createReservation({
  id: toReservationId("res-001"),
  reference: toReservationReference("BK-LIS-001"),
  snapshot,
  createdAt: "2026-07-01T09:30:00.000Z",
});

describe("reservation mapper", () => {
  it("maps a confirmed reservation to a DTO that honors the wire contract", () => {
    const dto = toReservationDto(confirmed);
    // Parsing proves the produced DTO satisfies the contract, not just the type.
    expect(() => reservationDtoSchema.parse(dto)).not.toThrow();
    expect(dto.status).toBe("confirmed");
    expect(dto.cancellation).toBeNull();
    expect(dto.snapshot.pricePerNight).toEqual({
      amountMinorUnits: 24000,
      currency: "EUR",
    });
  });

  it("round-trips a confirmed reservation domain → DTO → domain", () => {
    expect(toDomainReservation(toReservationDto(confirmed))).toEqual(confirmed);
  });

  it("round-trips a cancelled reservation, carrying the cancellation", () => {
    const cancelled = cancel(confirmed, {
      reason: "Guest changed plans",
      cancelledAt: "2026-07-05T14:00:00.000Z",
    });
    const dto = toReservationDto(cancelled);
    expect(dto.status).toBe("cancelled");
    expect(dto.cancellation).toEqual({
      reason: "Guest changed plans",
      cancelledAt: "2026-07-05T14:00:00.000Z",
    });
    expect(() => reservationDtoSchema.parse(dto)).not.toThrow();
    expect(toDomainReservation(dto)).toEqual(cancelled);
  });
});
