import { describe, expect, it } from "vitest";

import { createReservationRequestSchema } from "./create-reservation.js";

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

describe("createReservationRequestSchema", () => {
  it("carries the full frozen snapshot, price included, and mints nothing", () => {
    const parsed = createReservationRequestSchema.parse({ snapshot });
    expect(parsed.snapshot.pricePerNight).toEqual({
      amountMinorUnits: 24000,
      currency: "EUR",
    });
    // The client never sends id / reference / status / createdAt — the server
    // mints those. The request is exactly { snapshot }.
    expect(Object.keys(parsed)).toEqual(["snapshot"]);
  });

  it("rejects a request whose snapshot omits the frozen price", () => {
    const priceless: Record<string, unknown> = { ...snapshot };
    delete priceless["pricePerNight"];
    expect(
      createReservationRequestSchema.safeParse({ snapshot: priceless }).success,
    ).toBe(false);
  });
});
