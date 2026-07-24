import { describe, expect, it } from "vitest";

import {
  reservationDtoSchema,
  reservationListResponseSchema,
  reservationStatusSchema,
} from "./reservation.js";

const snapshot = {
  hotelId: "belem-riverside",
  hotelName: "Belém Riverside",
  hotelLocation: { city: "Lisbon", country: "Portugal" },
  roomTypeId: "belem-riverside-river-suite",
  roomTypeName: "River Suite",
  bedConfig: "1 king + 1 sofa bed",
  tripContext: {
    checkIn: "2026-08-10",
    checkOut: "2026-08-14",
    adults: 2,
    children: 0,
    rooms: 1,
  },
  leadGuest: {
    fullName: "Ana Ferreira",
    email: "ana@example.com",
    phone: "+351 912 345 678",
  },
  pricePerNight: { amountMinorUnits: 24000, currency: "EUR" },
};

const confirmed = {
  id: "res-001",
  reference: "BK-LIS-001",
  status: "confirmed",
  snapshot,
  createdAt: "2026-07-01T09:30:00.000Z",
  cancellation: null,
};

const cancelled = {
  ...confirmed,
  id: "res-002",
  reference: "BK-LIS-002",
  status: "cancelled",
  cancellation: {
    reason: "Guest changed plans",
    cancelledAt: "2026-07-05T14:00:00.000Z",
  },
};

describe("reservationStatusSchema", () => {
  it("is the closed confirmed/cancelled union", () => {
    expect(reservationStatusSchema.options).toEqual(["confirmed", "cancelled"]);
    expect(reservationStatusSchema.safeParse("pending").success).toBe(false);
  });
});

describe("reservationDtoSchema", () => {
  it("accepts a confirmed reservation with no cancellation", () => {
    expect(reservationDtoSchema.parse(confirmed)).toEqual(confirmed);
  });

  it("accepts a cancelled reservation carrying its cancellation", () => {
    expect(reservationDtoSchema.parse(cancelled)).toEqual(cancelled);
  });

  it("rejects a confirmed reservation that carries a cancellation", () => {
    expect(
      reservationDtoSchema.safeParse({
        ...confirmed,
        cancellation: {
          reason: "impossible",
          cancelledAt: "2026-07-05T14:00:00.000Z",
        },
      }).success,
    ).toBe(false);
  });

  it("rejects a cancelled reservation missing its cancellation", () => {
    expect(
      reservationDtoSchema.safeParse({
        ...cancelled,
        cancellation: null,
      }).success,
    ).toBe(false);
  });
});

describe("reservationListResponseSchema", () => {
  it("wraps reservations in an envelope; an empty list is valid", () => {
    expect(
      reservationListResponseSchema.parse({ reservations: [confirmed] })
        .reservations,
    ).toHaveLength(1);
    expect(reservationListResponseSchema.parse({ reservations: [] })).toEqual({
      reservations: [],
    });
    // A bare array is not the contract — the envelope leaves room for pagination.
    expect(
      reservationListResponseSchema.safeParse([confirmed]).success,
    ).toBe(false);
  });
});
