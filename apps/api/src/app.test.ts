import { describe, expect, it } from "vitest";

import { apiErrorBodySchema } from "@repo/contracts/shared/api-error";
import { hotelSearchResponseSchema } from "@repo/contracts/hotel/hotel-summary";
import {
  reservationDtoSchema,
  reservationListResponseSchema,
} from "@repo/contracts/reservation/reservation";
import { hotelDetails } from "@repo/fixtures/hotels";
import { seedReservations } from "@repo/fixtures/reservations";

import { createApp } from "./app.js";
import { createDependencies } from "./dependencies.js";

// In-process requests through Hono's app.request(): no server, no network.
// A fresh app per test, so the in-memory store starts from the seed each time.
const NOW = "2026-07-25T09:00:00.000Z";
const fresh = () => createApp(createDependencies({ now: () => NOW }));

const trip =
  "checkIn=2026-03-03&checkOut=2026-03-07&adults=2&children=0&rooms=1";

const post = (body: unknown) => ({
  method: "POST",
  headers: { "content-type": "application/json" },
  body: typeof body === "string" ? body : JSON.stringify(body),
});

async function expectError(response: Response, status: number, code: string) {
  expect(response.status).toBe(status);
  const body = apiErrorBodySchema.parse(await response.json());
  expect(body.code).toBe(code);
  return body;
}

const newSnapshot = seedReservations[0]!.snapshot;

describe("GET /api/hotels", () => {
  it("returns the destination's summaries in the contract shape", async () => {
    const response = await fresh().request(
      `/api/hotels?destination=lisbon&${trip}`,
    );
    expect(response.status).toBe(200);

    const body = hotelSearchResponseSchema.parse(await response.json());
    expect(body.hotels.map((h) => h.id).sort()).toEqual([
      "alfama-terrace",
      "belem-riverside",
      "chiado-express",
      "lisboa-plaza",
    ]);
    expect(body.hotels.find((h) => h.id === "lisboa-plaza")).toEqual({
      id: "lisboa-plaza",
      name: "Lisboa Plaza",
      city: "Lisbon",
      country: "Portugal",
      starRating: 4,
      mainImage: "/images/hotels/lisboa-plaza-1.svg",
      amenities: ["wifi", "pool", "restaurant"],
    });
  });

  it("matches the country too", async () => {
    const response = await fresh().request(
      `/api/hotels?destination=portugal&${trip}`,
    );
    const body = hotelSearchResponseSchema.parse(await response.json());
    expect(body.hotels).toHaveLength(7);
  });

  it("returns an empty list for an unknown destination", async () => {
    const response = await fresh().request(
      `/api/hotels?destination=berlin&${trip}`,
    );
    expect(await response.json()).toEqual({ hotels: [] });
  });

  it("reports invalid search criteria as internal (closed error taxonomy)", async () => {
    await expectError(
      await fresh().request("/api/hotels?destination=lisbon"),
      500,
      "internal",
    );
  });
});

describe("GET /api/hotels/:hotelId", () => {
  it("returns the detail DTO, identical to the fixture the mock serves", async () => {
    const response = await fresh().request("/api/hotels/belem-riverside");
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(
      hotelDetails.find((h) => h.id === "belem-riverside"),
    );
  });

  it("404s an unknown id with the envelope", async () => {
    const body = await expectError(
      await fresh().request("/api/hotels/nowhere"),
      404,
      "not_found",
    );
    expect(body.message).toBe('No hotel with id "nowhere"');
  });
});

describe("reservation queries", () => {
  it("GET /api/reservations lists the seed", async () => {
    const response = await fresh().request("/api/reservations");
    expect(response.status).toBe(200);
    const body = reservationListResponseSchema.parse(await response.json());
    expect(body.reservations).toEqual(seedReservations);
  });

  it("GET /api/reservations/:id returns one reservation", async () => {
    const response = await fresh().request("/api/reservations/res-bcn-002");
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(
      seedReservations.find((r) => r.id === "res-bcn-002"),
    );
  });

  it("GET /api/reservations/:id 404s an unknown id", async () => {
    await expectError(
      await fresh().request("/api/reservations/res-nope"),
      404,
      "not_found",
    );
  });
});

describe("POST /api/reservations", () => {
  it("creates a confirmed reservation with server-minted identity", async () => {
    const app = fresh();
    const response = await app.request(
      "/api/reservations",
      post({ snapshot: newSnapshot }),
    );
    expect(response.status).toBe(201);

    const created = reservationDtoSchema.parse(await response.json());
    expect(created).toEqual({
      id: "res-004",
      reference: "BK-004",
      status: "confirmed",
      snapshot: newSnapshot,
      createdAt: NOW,
      cancellation: null,
    });

    const fetched = await app.request("/api/reservations/res-004");
    expect(await fetched.json()).toEqual(created);
  });

  it("reports malformed JSON as internal", async () => {
    await expectError(
      await fresh().request("/api/reservations", post("{not json")),
      500,
      "internal",
    );
  });

  it("reports a body that breaks the contract as internal", async () => {
    await expectError(
      await fresh().request(
        "/api/reservations",
        post({ snapshot: { hotelId: "x" } }),
      ),
      500,
      "internal",
    );
  });
});

describe("POST /api/reservations/:id/cancel", () => {
  it("cancels a confirmed reservation through the domain state machine", async () => {
    const response = await fresh().request(
      "/api/reservations/res-lis-001/cancel",
      post({ reason: "Guest changed plans" }),
    );
    expect(response.status).toBe(200);

    const cancelled = reservationDtoSchema.parse(await response.json());
    expect(cancelled.status).toBe("cancelled");
    expect(cancelled.cancellation).toEqual({
      reason: "Guest changed plans",
      cancelledAt: NOW,
    });
  });

  it("refuses an already-cancelled reservation with the domain's message (the mock is idempotent)", async () => {
    const body = await expectError(
      await fresh().request(
        "/api/reservations/res-opo-003/cancel",
        post({ reason: "again" }),
      ),
      500,
      "internal",
    );
    expect(body.message).toBe(
      "Cannot cancel reservation res-opo-003: status is cancelled",
    );
  });

  it("404s an unknown id, whatever the body (lookup first, like the mock)", async () => {
    await expectError(
      await fresh().request(
        "/api/reservations/res-nope/cancel",
        post({ reason: "x" }),
      ),
      404,
      "not_found",
    );
    await expectError(
      await fresh().request("/api/reservations/res-nope/cancel", post("{bad")),
      404,
      "not_found",
    );
  });
});

describe("unknown routes", () => {
  it("404 with the envelope", async () => {
    await expectError(
      await fresh().request("/api/nothing-here"),
      404,
      "not_found",
    );
  });
});
