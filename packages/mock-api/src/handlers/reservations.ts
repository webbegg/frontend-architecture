import { HttpResponse, http } from "msw";

import type { ApiErrorBody } from "@repo/contracts/shared/api-error";
import { cancelReservationRequestSchema } from "@repo/contracts/reservation/cancel-reservation";
import { createReservationRequestSchema } from "@repo/contracts/reservation/create-reservation";
import type { ReservationDto } from "@repo/contracts/reservation/reservation";
import { seedReservations } from "@repo/fixtures/reservations";

import { scenarioResponse } from "../scenarios.js";

// In-memory reservations backend. A real server owns its own persistence and
// transition logic; the boundary matrix keeps mock-api blind to the
// reservations domain (no @repo/reservations allow — ADR 0004), so the mock
// re-states the confirmed→cancelled edge itself rather than reusing the domain.
// Seeded from the fixtures, keyed by reservation id.
const store = new Map<string, ReservationDto>(
  seedReservations.map((r) => [r.id, r]),
);

// Server-minted identity for a freshly created reservation. Sequence continues
// past the seed count so ids never collide with the fixtures.
let sequence = store.size;

function notFound(message: string): Response {
  const body: ApiErrorBody = { code: "not_found", message };
  return HttpResponse.json(body, { status: 404 });
}

function internal(message: string): Response {
  const body: ApiErrorBody = { code: "internal", message };
  return HttpResponse.json(body, { status: 500 });
}

// Wildcard origin so one handler set matches both dev ports and Node tests.
export const reservationsHandlers = [
  // Create — the customer create-flow posts the full frozen snapshot; the
  // server mints id / reference / createdAt and lands the reservation
  // `confirmed`. The price rides inside the snapshot, frozen verbatim: the mock
  // neither computes nor looks up a rate (no pricing context — ADR 0008).
  http.post("*/api/reservations", async ({ request }) => {
    const scenario = await scenarioResponse(request);
    if (scenario) return scenario;

    const parsed = createReservationRequestSchema.safeParse(
      await request.json(),
    );
    if (!parsed.success) {
      // A well-typed client never lands here; the mock reports it can't process
      // the body within the closed error taxonomy rather than inventing a code.
      return internal("Malformed create-reservation request");
    }

    sequence += 1;
    const seq = String(sequence).padStart(3, "0");
    const reservation: ReservationDto = {
      id: `res-${seq}`,
      reference: `BK-${seq}`,
      status: "confirmed",
      snapshot: parsed.data.snapshot,
      createdAt: new Date().toISOString(),
      cancellation: null,
    };
    store.set(reservation.id, reservation);
    return HttpResponse.json(reservation, { status: 201 });
  }),

  // List — the admin's index. Empty is a first-class state.
  http.get("*/api/reservations", async ({ request }) => {
    const scenario = await scenarioResponse(request);
    if (scenario) return scenario;

    return HttpResponse.json({ reservations: [...store.values()] });
  }),

  // Cancel — the admin's single write. Unknown id 404s; an already-cancelled
  // reservation is returned unchanged (idempotent — the admin gates the button
  // on canCancel, so this is defensive).
  http.post("*/api/reservations/:id/cancel", async ({ request, params }) => {
    const scenario = await scenarioResponse(request);
    if (scenario) return scenario;

    const id = String(params["id"]);
    const existing = store.get(id);
    if (!existing) return notFound(`No reservation with id "${id}"`);

    const parsed = cancelReservationRequestSchema.safeParse(
      await request.json(),
    );
    if (!parsed.success) return internal("Malformed cancel request");

    if (existing.status === "cancelled") {
      return HttpResponse.json(existing);
    }

    const cancelled: ReservationDto = {
      ...existing,
      status: "cancelled",
      cancellation: {
        reason: parsed.data.reason,
        cancelledAt: new Date().toISOString(),
      },
    };
    store.set(id, cancelled);
    return HttpResponse.json(cancelled);
  }),

  // Get — a single reservation by id; unknown ids 404 with the envelope.
  http.get("*/api/reservations/:id", async ({ request, params }) => {
    const scenario = await scenarioResponse(request);
    if (scenario) return scenario;

    const id = String(params["id"]);
    const reservation = store.get(id);
    if (!reservation) return notFound(`No reservation with id "${id}"`);

    return HttpResponse.json(reservation);
  }),
];
