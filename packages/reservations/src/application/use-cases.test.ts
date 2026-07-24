import { describe, expect, it } from "vitest";

import { createReservationsApi } from "@repo/api-client";

import {
  toHotelId,
  toRoomTypeId,
  type BookingSnapshot,
} from "../domain/booking-snapshot.js";
import { toEmailAddress } from "../domain/lead-guest.js";
import { canCancel, toReservationId } from "../domain/reservation.js";
import { createHttpReservationRepository } from "../infrastructure/index.js";
import {
  createCancelReservation,
  createCreateReservation,
  createGetReservation,
  createListReservations,
} from "./index.js";

// Talks real HTTP to the @repo/mock-api reservations backend (vitest.setup.ts).
const repository = createHttpReservationRepository(
  createReservationsApi({ baseUrl: "http://api.test/api" }),
);
const listReservations = createListReservations(repository);
const getReservation = createGetReservation(repository);
const createReservation = createCreateReservation(repository);
const cancelReservation = createCancelReservation(repository);

const newSnapshot: BookingSnapshot = {
  hotelId: toHotelId("belem-riverside"),
  hotelName: "Belém Riverside",
  hotelLocation: { city: "Lisbon", country: "Portugal" },
  roomTypeId: toRoomTypeId("belem-riverside-river-suite"),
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
    email: toEmailAddress("ana@example.com"),
    phone: "+351 912 345 678",
  },
  pricePerNight: { amountMinorUnits: 24000, currency: "EUR" },
};

describe("ListReservations", () => {
  it("returns every seeded reservation as a domain reservation", async () => {
    const reservations = await listReservations();
    expect(reservations.map((r) => r.id).sort()).toEqual([
      "res-bcn-002",
      "res-lis-001",
      "res-opo-003",
    ]);
  });
});

describe("GetReservation", () => {
  it("loads one by id, cancellation and all", async () => {
    const cancelled = await getReservation(toReservationId("res-opo-003"));
    expect(cancelled.reference).toBe("BK-OPO-003");
    expect(cancelled.status).toBe("cancelled");
    expect(cancelled.cancellation).toEqual({
      reason: "Guest changed travel dates",
      cancelledAt: "2026-07-02T08:40:00.000Z",
    });
  });
});

describe("CreateReservation", () => {
  it("posts the frozen snapshot and lands a confirmed, server-identified reservation", async () => {
    const created = await createReservation(newSnapshot);

    expect(created.status).toBe("confirmed");
    expect(created.cancellation).toBeNull();
    expect(created.id).not.toHaveLength(0);
    // The snapshot round-trips verbatim — the server neither joins the catalog
    // nor recomputes the rate (ADR 0007 / 0008).
    expect(created.snapshot.hotelName).toBe("Belém Riverside");
    expect(created.snapshot.pricePerNight).toEqual({
      amountMinorUnits: 24000,
      currency: "EUR",
    });

    // It is now readable back by its minted id.
    const fetched = await getReservation(created.id);
    expect(fetched.reference).toBe(created.reference);
  });
});

describe("CancelReservation", () => {
  it("drives a confirmed reservation to cancelled, stamping the reason", async () => {
    const before = await getReservation(toReservationId("res-lis-001"));
    expect(canCancel(before)).toBe(true);

    const cancelled = await cancelReservation(
      toReservationId("res-lis-001"),
      "Guest changed plans",
    );

    expect(cancelled.status).toBe("cancelled");
    expect(cancelled.cancellation?.reason).toBe("Guest changed plans");
    expect(cancelled.cancellation?.cancelledAt).toEqual(expect.any(String));
    expect(canCancel(cancelled)).toBe(false);
  });
});
