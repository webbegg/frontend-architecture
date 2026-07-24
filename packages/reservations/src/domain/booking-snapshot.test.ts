import { describe, expect, it } from "vitest";

import {
  stayNights,
  stayTotal,
  toHotelId,
  toRoomTypeId,
  type BookingSnapshot,
} from "./booking-snapshot.js";
import { toEmailAddress } from "./lead-guest.js";

const snapshot = (
  overrides: Partial<BookingSnapshot> = {},
): BookingSnapshot => ({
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
  ...overrides,
});

describe("stayNights", () => {
  it("counts calendar nights between check-in and check-out", () => {
    expect(stayNights(snapshot().tripContext)).toBe(4);
  });

  it("counts correctly across a month boundary", () => {
    const nights = stayNights({
      checkIn: "2026-11-28",
      checkOut: "2026-12-02",
      adults: 1,
      children: 0,
      rooms: 1,
    });
    expect(nights).toBe(4);
  });

  it("is timezone-invariant — a DST-boundary stay still counts whole nights", () => {
    // Europe crosses to summer time on 2026-03-29; a naive local-Date diff
    // would drop or add an hour and risk an off-by-one night.
    const nights = stayNights({
      checkIn: "2026-03-28",
      checkOut: "2026-03-30",
      adults: 2,
      children: 0,
      rooms: 1,
    });
    expect(nights).toBe(2);
  });

  it("clamps a same-day range to zero nights", () => {
    const nights = stayNights({
      checkIn: "2026-03-03",
      checkOut: "2026-03-03",
      adults: 2,
      children: 0,
      rooms: 1,
    });
    expect(nights).toBe(0);
  });

  it("clamps a reversed range to zero rather than going negative", () => {
    const nights = stayNights({
      checkIn: "2026-03-07",
      checkOut: "2026-03-03",
      adults: 2,
      children: 0,
      rooms: 1,
    });
    expect(nights).toBe(0);
  });
});

describe("stayTotal", () => {
  it("derives the total as pricePerNight × nights, keeping the currency", () => {
    expect(stayTotal(snapshot())).toEqual({
      amountMinorUnits: 48000,
      currency: "EUR",
    });
  });

  it("is zero for a zero-night stay", () => {
    const total = stayTotal(
      snapshot({
        tripContext: {
          checkIn: "2026-03-03",
          checkOut: "2026-03-03",
          adults: 2,
          children: 0,
          rooms: 1,
        },
      }),
    );
    expect(total.amountMinorUnits).toBe(0);
  });
});
