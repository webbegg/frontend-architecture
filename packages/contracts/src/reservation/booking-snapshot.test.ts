import { describe, expect, it } from "vitest";

import {
  bookingSnapshotDtoSchema,
  tripContextDtoSchema,
} from "./booking-snapshot.js";

const validTripContext = {
  checkIn: "2026-08-10",
  checkOut: "2026-08-14",
  adults: 2,
  children: 0,
  rooms: 1,
};

const validSnapshot = {
  hotelId: "belem-riverside",
  hotelName: "Belém Riverside",
  hotelLocation: { city: "Lisbon", country: "Portugal" },
  roomTypeId: "belem-riverside-river-suite",
  roomTypeName: "River Suite",
  bedConfig: "1 king + 1 sofa bed",
  tripContext: validTripContext,
  leadGuest: {
    fullName: "Ana Ferreira",
    email: "ana@example.com",
    phone: "+351 912 345 678",
  },
  pricePerNight: { amountMinorUnits: 24000, currency: "EUR" },
};

describe("tripContextDtoSchema", () => {
  it("accepts a valid range and rejects check-out on/before check-in", () => {
    expect(tripContextDtoSchema.parse(validTripContext)).toEqual(
      validTripContext,
    );
    expect(
      tripContextDtoSchema.safeParse({
        ...validTripContext,
        checkOut: "2026-08-10",
      }).success,
    ).toBe(false);
  });
});

describe("bookingSnapshotDtoSchema", () => {
  it("accepts a faithful snapshot", () => {
    expect(bookingSnapshotDtoSchema.parse(validSnapshot)).toEqual(validSnapshot);
  });

  it("requires provenance ids but leaves them unbranded plain strings", () => {
    expect(
      bookingSnapshotDtoSchema.safeParse({ ...validSnapshot, hotelId: "" })
        .success,
    ).toBe(false);
    // A plain string id is accepted — no brand, no format constraint.
    expect(bookingSnapshotDtoSchema.parse(validSnapshot).hotelId).toBe(
      "belem-riverside",
    );
  });

  it("carries only display fields — extra catalog fields are stripped", () => {
    const parsed = bookingSnapshotDtoSchema.parse({
      ...validSnapshot,
      starRating: 5,
      amenities: ["wifi", "pool"],
    });
    expect(parsed).not.toHaveProperty("starRating");
    expect(parsed).not.toHaveProperty("amenities");
  });
});
