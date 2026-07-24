import { HttpResponse, http } from "msw";
import { describe, expect, it } from "vitest";

import { createReservationsApi, toApiError } from "./index.js";
import { server } from "./test/server.js";

const BASE_URL = "http://api.test/api";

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
  pricePerNight: { amountMinorUnits: 24000, currency: "EUR" as const },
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
  status: "cancelled",
  cancellation: {
    reason: "Guest changed plans",
    cancelledAt: "2026-07-05T14:00:00.000Z",
  },
};

describe("createReservationsApi", () => {
  it("createReservation posts the snapshot and returns the parsed reservation", async () => {
    let received: unknown;
    server.use(
      http.post("*/api/reservations", async ({ request }) => {
        received = await request.json();
        return HttpResponse.json(confirmed, { status: 201 });
      }),
    );

    const api = createReservationsApi({ baseUrl: BASE_URL });
    const response = await api.createReservation({ snapshot });

    expect(response).toEqual(confirmed);
    expect(received).toEqual({ snapshot });
  });

  it("listReservations returns the parsed envelope", async () => {
    server.use(
      http.get("*/api/reservations", () =>
        HttpResponse.json({ reservations: [confirmed, cancelled] }),
      ),
    );

    const api = createReservationsApi({ baseUrl: BASE_URL });
    const response = await api.listReservations();

    expect(response.reservations).toHaveLength(2);
  });

  it("getReservationById returns the parsed reservation and URL-encodes the id", async () => {
    let requestedPath: string | undefined;
    server.use(
      http.get("*/api/reservations/:id", ({ request }) => {
        requestedPath = new URL(request.url).pathname;
        return HttpResponse.json(confirmed);
      }),
    );

    const api = createReservationsApi({ baseUrl: BASE_URL });
    const response = await api.getReservationById("res 001/x");

    expect(response).toEqual(confirmed);
    expect(requestedPath).toBe("/api/reservations/res%20001%2Fx");
  });

  it("cancelReservation posts the reason to /cancel and returns the cancelled reservation", async () => {
    let received: unknown;
    let requestedPath: string | undefined;
    server.use(
      http.post("*/api/reservations/:id/cancel", async ({ request }) => {
        received = await request.json();
        requestedPath = new URL(request.url).pathname;
        return HttpResponse.json(cancelled);
      }),
    );

    const api = createReservationsApi({ baseUrl: BASE_URL });
    const response = await api.cancelReservation("res-001", {
      reason: "Guest changed plans",
    });

    expect(response.status).toBe("cancelled");
    expect(received).toEqual({ reason: "Guest changed plans" });
    expect(requestedPath).toBe("/api/reservations/res-001/cancel");
  });
});

describe("reservations toApiError", () => {
  it("maps a malformed 2xx payload to a validation error", async () => {
    server.use(
      http.get("*/api/reservations", () =>
        HttpResponse.json({ reservations: [{ id: "res-001" }] }),
      ),
    );

    const api = createReservationsApi({ baseUrl: BASE_URL });
    const error = await api.listReservations().then(
      () => {
        throw new Error("expected listReservations to reject");
      },
      (raw: unknown) => toApiError(raw),
    );

    expect(error.kind).toBe("validation");
  });

  it("maps a 404 on an unknown reservation to an http error with the envelope", async () => {
    server.use(
      http.get("*/api/reservations/:id", () =>
        HttpResponse.json(
          { code: "not_found", message: "No such reservation" },
          { status: 404 },
        ),
      ),
    );

    const api = createReservationsApi({ baseUrl: BASE_URL });
    const error = await api.getReservationById("nope").then(
      () => {
        throw new Error("expected getReservationById to reject");
      },
      (raw: unknown) => toApiError(raw),
    );

    expect(error).toEqual({
      kind: "http",
      status: 404,
      body: { code: "not_found", message: "No such reservation" },
    });
  });
});
