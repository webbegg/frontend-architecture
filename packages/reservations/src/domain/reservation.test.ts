import { describe, expect, it } from "vitest";

import {
  toHotelId,
  toRoomTypeId,
  type BookingSnapshot,
} from "./booking-snapshot.js";
import { ReservationError } from "./errors.js";
import { toEmailAddress } from "./lead-guest.js";
import {
  cancel,
  canCancel,
  createReservation,
  toReservationId,
  toReservationReference,
  type CreateReservationInput,
} from "./reservation.js";

const snapshot: BookingSnapshot = {
  hotelId: toHotelId("lisboa-plaza"),
  hotelName: "Lisboa Plaza",
  hotelLocation: { city: "Lisbon", country: "Portugal" },
  roomTypeId: toRoomTypeId("lisboa-plaza-deluxe-double"),
  roomTypeName: "Deluxe Double",
  bedConfig: "1 king",
  tripContext: {
    checkIn: "2026-03-03",
    checkOut: "2026-03-07",
    adults: 2,
    children: 0,
    rooms: 1,
  },
  leadGuest: {
    fullName: "Ada Lovelace",
    email: toEmailAddress("ada@example.com"),
    phone: "+351 912 345 678",
  },
  pricePerNight: { amountMinorUnits: 12000, currency: "EUR" },
};

const input: CreateReservationInput = {
  id: toReservationId("res-lisboa-001"),
  reference: toReservationReference("BK-LIS-001"),
  snapshot,
  createdAt: "2026-02-01T10:00:00.000Z",
};

describe("createReservation", () => {
  it("lands directly in confirmed with no cancellation", () => {
    const reservation = createReservation(input);
    expect(reservation.status).toBe("confirmed");
    expect(reservation.cancellation).toBeNull();
  });

  it("carries the injected identity, snapshot, and timestamp verbatim", () => {
    const reservation = createReservation(input);
    expect(reservation.id).toBe("res-lisboa-001");
    expect(reservation.reference).toBe("BK-LIS-001");
    expect(reservation.createdAt).toBe("2026-02-01T10:00:00.000Z");
    expect(reservation.snapshot).toBe(snapshot);
  });
});

describe("canCancel", () => {
  it("permits cancelling a confirmed reservation", () => {
    expect(canCancel(createReservation(input))).toBe(true);
  });

  it("refuses an already-cancelled reservation", () => {
    const cancelled = cancel(createReservation(input), {
      reason: "guest request",
      cancelledAt: "2026-02-10T09:00:00.000Z",
    });
    expect(canCancel(cancelled)).toBe(false);
  });
});

describe("cancel", () => {
  it("walks the single edge to cancelled and records the cancellation", () => {
    const cancelled = cancel(createReservation(input), {
      reason: "guest request",
      cancelledAt: "2026-02-10T09:00:00.000Z",
    });
    expect(cancelled.status).toBe("cancelled");
    expect(cancelled.cancellation).toEqual({
      reason: "guest request",
      cancelledAt: "2026-02-10T09:00:00.000Z",
    });
  });

  it("leaves the original reservation untouched (returns a new value)", () => {
    const confirmed = createReservation(input);
    cancel(confirmed, {
      reason: "guest request",
      cancelledAt: "2026-02-10T09:00:00.000Z",
    });
    expect(confirmed.status).toBe("confirmed");
    expect(confirmed.cancellation).toBeNull();
  });

  it("throws a ReservationError when cancelling an already-cancelled reservation", () => {
    const cancelled = cancel(createReservation(input), {
      reason: "guest request",
      cancelledAt: "2026-02-10T09:00:00.000Z",
    });
    expect(() =>
      cancel(cancelled, {
        reason: "double cancel",
        cancelledAt: "2026-02-11T09:00:00.000Z",
      }),
    ).toThrow(ReservationError);
  });
});
