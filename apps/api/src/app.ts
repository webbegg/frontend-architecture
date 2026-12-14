import { Hono } from "hono";

import { searchCriteriaSchema } from "@repo/contracts/hotel/search-criteria";
import { cancelReservationRequestSchema } from "@repo/contracts/reservation/cancel-reservation";
import { createReservationRequestSchema } from "@repo/contracts/reservation/create-reservation";
import type { ReservationListResponse } from "@repo/contracts/reservation/reservation";
import type { HotelCatalogUseCases } from "@repo/hotel-catalog/application";
import { toHotelId } from "@repo/hotel-catalog/domain";
import { HotelNotFoundError } from "@repo/hotel-catalog/infrastructure";
import type { ReservationUseCases } from "@repo/reservations/application";
import { ReservationError, toReservationId } from "@repo/reservations/domain";
import {
  ReservationNotFoundError,
  toDomainSnapshot,
  toReservationDto,
} from "@repo/reservations/infrastructure";

import {
  internal,
  MalformedRequestError,
  notFound,
  parseWith,
  readJsonBody,
  toHotelDetailDto,
  toHotelSummaryDto,
} from "./http.js";

// The use-cases are injected, so the HTTP layer never knows which adapters sit
// behind them (dependencies.ts decides). One domain, three drivers: the two
// frontends and this server (ADR 0010).
export interface AppDeps {
  hotels: HotelCatalogUseCases;
  reservations: ReservationUseCases;
}

export function createApp(deps: AppDeps) {
  const hotels = new Hono()
    .get("/", async (c) => {
      const criteria = parseWith(
        searchCriteriaSchema,
        c.req.query(),
        "search criteria",
      );
      const found = await deps.hotels.searchHotels(criteria);
      return c.json({ hotels: found.map(toHotelSummaryDto) });
    })
    .get("/:hotelId", async (c) => {
      const details = await deps.hotels.getHotelDetails(
        toHotelId(c.req.param("hotelId")),
      );
      return c.json(toHotelDetailDto(details));
    });

  const reservations = new Hono()
    .post("/", async (c) => {
      const { snapshot } = await readJsonBody(
        c,
        createReservationRequestSchema,
        "create-reservation request",
      );
      const created = await deps.reservations.createReservation(
        toDomainSnapshot(snapshot),
      );
      return c.json(toReservationDto(created), 201);
    })
    .get("/", async (c) => {
      const all = await deps.reservations.listReservations();
      const body: ReservationListResponse = {
        reservations: all.map(toReservationDto),
      };
      return c.json(body);
    })
    .get("/:id", async (c) => {
      const reservation = await deps.reservations.getReservation(
        toReservationId(c.req.param("id")),
      );
      return c.json(toReservationDto(reservation));
    })
    .post("/:id/cancel", async (c) => {
      // Look the id up before reading the body, as the mock does: an unknown id
      // is a 404 whatever the body says.
      const id = toReservationId(c.req.param("id"));
      await deps.reservations.getReservation(id);
      const { reason } = await readJsonBody(
        c,
        cancelReservationRequestSchema,
        "cancel request",
      );
      const cancelled = await deps.reservations.cancelReservation(id, reason);
      return c.json(toReservationDto(cancelled));
    });

  const app = new Hono().basePath("/api");
  app.route("/hotels", hotels);
  app.route("/reservations", reservations);

  // The lookup misses are THE 404 seam; everything else is one 500 body. Only
  // errors whose message is meant for the caller are echoed: malformed
  // requests and domain rule violations.
  app.onError((error, c) => {
    if (
      error instanceof HotelNotFoundError ||
      error instanceof ReservationNotFoundError
    ) {
      return c.json(notFound(error.message), 404);
    }
    if (
      error instanceof MalformedRequestError ||
      error instanceof ReservationError
    ) {
      return c.json(internal(error.message), 500);
    }
    console.error(error);
    return c.json(internal("Internal server error"), 500);
  });

  app.notFound((c) =>
    c.json(notFound(`No route for ${c.req.method} ${c.req.path}`), 404),
  );

  return app;
}
