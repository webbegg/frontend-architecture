import { describe, expect, it } from "vitest";

import { seedReservations } from "@repo/fixtures/reservations";

import {
  toHotelId,
  toRoomTypeId,
  type BookingSnapshot,
} from "../domain/booking-snapshot.js";
import { ReservationError } from "../domain/errors.js";
import { toEmailAddress } from "../domain/lead-guest.js";
import { toReservationId } from "../domain/reservation.js";
import {
  createInMemoryReservationRepository,
  ReservationNotFoundError,
  toDomainReservation,
} from "./index.js";

// The seed is mapped DTO→domain here, in the test, exactly as the server's
// composition root does it: the adapter itself never sees the fixtures.
const NOW = "2026-07-24T12:00:00.000Z";
const fresh = () =>
  createInMemoryReservationRepository(
    seedReservations.map(toDomainReservation),
    {
      now: () => NOW,
    },
  );

const snapshot: BookingSnapshot = {
  hotelId: toHotelId("lisboa-plaza"),
  hotelName: "Lisboa Plaza",
  hotelLocation: { city: "Lisbon", country: "Portugal" },
  roomTypeId: toRoomTypeId("lisboa-plaza-deluxe-double"),
  roomTypeName: "Deluxe Double",
  bedConfig: "1 king",
  tripContext: {
    checkIn: "2026-09-01",
    checkOut: "2026-09-04",
    adults: 2,
    children: 0,
    rooms: 1,
  },
  leadGuest: {
    fullName: "Alex Example",
    email: toEmailAddress("alex@example.com"),
    phone: "+351 900 000 000",
  },
  pricePerNight: { amountMinorUnits: 14_500, currency: "EUR" },
};

describe("InMemoryReservationRepository queries", () => {
  it("lists the seed", async () => {
    const all = await fresh().list();
    expect(all.map((r) => r.id)).toEqual([
      "res-lis-001",
      "res-bcn-002",
      "res-opo-003",
    ]);
  });

  it("gets a seeded reservation by id", async () => {
    const r = await fresh().getById(toReservationId("res-bcn-002"));
    expect(r.reference).toBe("BK-BCN-002");
    expect(r.status).toBe("confirmed");
  });

  it("rejects an unknown id with ReservationNotFoundError", async () => {
    const error = await fresh()
      .getById(toReservationId("res-nope"))
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ReservationNotFoundError);
    expect((error as ReservationNotFoundError).id).toBe("res-nope");
  });
});

describe("InMemoryReservationRepository.create", () => {
  it("mints server identity past the seed and lands confirmed with the frozen snapshot", async () => {
    const repository = fresh();
    const created = await repository.create(snapshot);

    expect(created).toEqual({
      id: "res-004",
      reference: "BK-004",
      status: "confirmed",
      snapshot,
      createdAt: NOW,
      cancellation: null,
    });
    expect(await repository.getById(created.id)).toEqual(created);

    const next = await repository.create(snapshot);
    expect(next.id).toBe("res-005");
    expect(next.reference).toBe("BK-005");
  });

  it("never overwrites a seeded reservation whose id matches the minted scheme", async () => {
    const [seeded] = seedReservations.map(toDomainReservation);
    const repository = createInMemoryReservationRepository(
      [{ ...seeded!, id: toReservationId("res-002") }],
      { now: () => NOW },
    );

    const created = await repository.create(snapshot);
    expect(created.id).toBe("res-003");
    expect((await repository.list()).map((r) => r.id)).toEqual([
      "res-002",
      "res-003",
    ]);
  });
});

describe("InMemoryReservationRepository.cancel", () => {
  it("runs the domain state machine on a confirmed reservation", async () => {
    const repository = fresh();
    const cancelled = await repository.cancel(
      toReservationId("res-lis-001"),
      "Guest changed plans",
    );

    expect(cancelled.status).toBe("cancelled");
    expect(cancelled.cancellation).toEqual({
      reason: "Guest changed plans",
      cancelledAt: NOW,
    });
    expect(await repository.getById(toReservationId("res-lis-001"))).toEqual(
      cancelled,
    );
  });

  it("refuses to cancel an already-cancelled reservation (no idempotent short-circuit)", async () => {
    await expect(
      fresh().cancel(toReservationId("res-opo-003"), "again"),
    ).rejects.toBeInstanceOf(ReservationError);
  });

  it("rejects an unknown id with ReservationNotFoundError", async () => {
    await expect(
      fresh().cancel(toReservationId("res-nope"), "reason"),
    ).rejects.toBeInstanceOf(ReservationNotFoundError);
  });

  it("keeps each repository's store independent of the seed and of each other", async () => {
    const a = fresh();
    await a.cancel(toReservationId("res-lis-001"), "reason");

    const b = fresh();
    expect((await b.getById(toReservationId("res-lis-001"))).status).toBe(
      "confirmed",
    );
  });
});
