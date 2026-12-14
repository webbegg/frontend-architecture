import { describe, expect, it } from "vitest";

import { createReservationsApi, toApiError } from "@repo/api-client";

import { toReservationId } from "../domain/reservation.js";
import { createHttpReservationRepository } from "./index.js";

// Talks real HTTP to the @repo/mock-api reservations fixtures (vitest.setup.ts).
const repository = createHttpReservationRepository(
  createReservationsApi({ baseUrl: "http://api.test/api" }),
);

describe("HttpReservationRepository.getById", () => {
  it("maps a seeded confirmed reservation into a full domain reservation", async () => {
    const reservation = await repository.getById(
      toReservationId("res-lis-001"),
    );

    expect(reservation).toEqual({
      id: "res-lis-001",
      reference: "BK-LIS-001",
      status: "confirmed",
      snapshot: {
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
          email: "ana.ferreira@example.com",
          phone: "+351 912 345 678",
        },
        pricePerNight: { amountMinorUnits: 24000, currency: "EUR" },
      },
      createdAt: "2026-07-01T09:30:00.000Z",
      cancellation: null,
    });
  });

  it("propagates an unknown id raw — normalization is the presentation layer's job", async () => {
    // Infrastructure does NOT catch: it lets the raw ky error through, and the
    // presentation `normalized()` wrapper turns it into an ApiError. Proven here
    // by running the same toApiError the wrapper uses over the propagated error.
    const error: unknown = await repository
      .getById(toReservationId("res-nope"))
      .then(
        () => {
          throw new Error("expected getById to reject");
        },
        (raw: unknown) => raw,
      );
    expect(toApiError(error)).toMatchObject({ kind: "http", status: 404 });
  });
});

describe("HttpReservationRepository.list", () => {
  it("maps every seeded DTO into a domain reservation", async () => {
    const reservations = await repository.list();
    expect(reservations).toHaveLength(3);
    const cancelled = reservations.find((r) => r.status === "cancelled");
    expect(cancelled?.cancellation?.reason).toBe("Guest changed travel dates");
  });
});
