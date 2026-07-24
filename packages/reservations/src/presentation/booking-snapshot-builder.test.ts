import { describe, expect, it } from "vitest";

import { stayTotal } from "../domain/booking-snapshot.js";
import {
  buildBookingSnapshot,
  type BuildBookingSnapshotInput,
} from "./booking-snapshot-builder.js";

const input: BuildBookingSnapshotInput = {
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

describe("buildBookingSnapshot", () => {
  it("assembles a frozen snapshot from plain catalog + form fields", () => {
    const snapshot = buildBookingSnapshot(input);

    expect(snapshot.hotelId).toBe("belem-riverside");
    expect(snapshot.hotelName).toBe("Belém Riverside");
    expect(snapshot.roomTypeId).toBe("belem-riverside-river-suite");
    expect(snapshot.roomTypeName).toBe("River Suite");
    expect(snapshot.bedConfig).toBe("1 king + 1 sofa bed");
    expect(snapshot.tripContext).toEqual(input.tripContext);
    expect(snapshot.pricePerNight).toEqual({
      amountMinorUnits: 24000,
      currency: "EUR",
    });
  });

  it("brands the guest email so the domain holds an already-valid value", () => {
    const snapshot = buildBookingSnapshot(input);

    expect(snapshot.leadGuest.email).toBe("ana@example.com");
    expect(snapshot.leadGuest.fullName).toBe("Ana Ferreira");
    expect(snapshot.leadGuest.phone).toBe("+351 912 345 678");
  });

  it("produces a snapshot whose derived total honours the frozen rate", () => {
    // 4 nights × €240.00 — proof the builder feeds the domain's derivation
    // (ADR 0008), not a stored total.
    expect(stayTotal(buildBookingSnapshot(input))).toEqual({
      amountMinorUnits: 96000,
      currency: "EUR",
    });
  });
});
