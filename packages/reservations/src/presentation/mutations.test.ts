import { describe, expect, it } from "vitest";

import { createReservationsApi } from "@repo/api-client";

import {
  createCancelReservation,
  createCreateReservation,
  createGetReservation,
  createListReservations,
} from "../application/index.js";
import {
  toHotelId,
  toRoomTypeId,
  type BookingSnapshot,
} from "../domain/booking-snapshot.js";
import { toEmailAddress } from "../domain/lead-guest.js";
import { toReservationId } from "../domain/reservation.js";
import { createHttpReservationRepository } from "../infrastructure/index.js";
import { createReservationMutations } from "./mutations.js";

const repository = createHttpReservationRepository(
  createReservationsApi({ baseUrl: "http://api.test/api" }),
);
const mutations = createReservationMutations({
  createReservation: createCreateReservation(repository),
  cancelReservation: createCancelReservation(repository),
  listReservations: createListReservations(repository),
  getReservation: createGetReservation(repository),
});

const snapshot: BookingSnapshot = {
  hotelId: toHotelId("rambla-grand"),
  hotelName: "Rambla Grand",
  hotelLocation: { city: "Barcelona", country: "Spain" },
  roomTypeId: toRoomTypeId("rambla-grand-promenade-double"),
  roomTypeName: "Promenade Double",
  bedConfig: "1 king",
  tripContext: {
    checkIn: "2026-09-02",
    checkOut: "2026-09-05",
    adults: 2,
    children: 1,
    rooms: 1,
  },
  leadGuest: {
    fullName: "Marc Oliver",
    email: toEmailAddress("marc@example.com"),
    phone: "+34 600 111 222",
  },
  pricePerNight: { amountMinorUnits: 31000, currency: "EUR" },
};

describe("createReservationMutations.create", () => {
  it("posts the snapshot and resolves to the confirmed reservation", async () => {
    const created = await mutations.create().mutationFn(snapshot);
    expect(created.status).toBe("confirmed");
    expect(created.snapshot.hotelName).toBe("Rambla Grand");
  });
});

describe("createReservationMutations.cancel", () => {
  it("cancels by id + reason and resolves to the cancelled reservation", async () => {
    const cancelled = await mutations
      .cancel()
      .mutationFn({ id: toReservationId("res-bcn-002"), reason: "No longer needed" });
    expect(cancelled.status).toBe("cancelled");
    expect(cancelled.cancellation?.reason).toBe("No longer needed");
  });

  it("normalizes a failed cancel into an ApiError", async () => {
    const error: unknown = await mutations
      .cancel()
      .mutationFn({ id: toReservationId("res-nope"), reason: "x" })
      .then(
        () => {
          throw new Error("expected mutationFn to reject");
        },
        (raw: unknown) => raw,
      );
    expect(error).toMatchObject({ kind: "http", status: 404 });
  });
});
