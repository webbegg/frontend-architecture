import ky, { HTTPError, SchemaValidationError, TimeoutError } from "ky";

import { hotelDetailDtoSchema } from "@repo/contracts/hotel/hotel-detail";
import { hotelSearchResponseSchema } from "@repo/contracts/hotel/hotel-summary";
import type { SearchCriteria } from "@repo/contracts/hotel/search-criteria";
import type { CancelReservationRequest } from "@repo/contracts/reservation/cancel-reservation";
import type { CreateReservationRequest } from "@repo/contracts/reservation/create-reservation";
import {
  reservationDtoSchema,
  reservationListResponseSchema,
} from "@repo/contracts/reservation/reservation";

export interface ApiClientConfig {
  baseUrl: string; // '/api' in apps (same-origin), absolute in tests
  timeoutMs?: number;
}

// Every query error IS one of these — consumers normalize via toApiError.
export type ApiError =
  | { kind: "http"; status: number; body: unknown } // non-2xx; body = pre-parsed envelope when present
  | { kind: "validation"; issues: SchemaValidationError["issues"] } // 2xx but DTO contract broken
  | { kind: "timeout" }
  | { kind: "network"; cause: unknown };

export function toApiError(error: unknown): ApiError {
  if (error instanceof HTTPError) {
    return {
      kind: "http",
      status: error.response.status,
      body: error.data, // ky pre-parses the body (envelope when the mock follows the contract)
    };
  }
  if (error instanceof SchemaValidationError) {
    return { kind: "validation", issues: error.issues };
  }
  if (error instanceof TimeoutError) {
    return { kind: "timeout" };
  }
  return { kind: "network", cause: error };
}

function toSearchParams(criteria: SearchCriteria): URLSearchParams {
  return new URLSearchParams({
    destination: criteria.destination,
    checkIn: criteria.checkIn,
    checkOut: criteria.checkOut,
    adults: String(criteria.adults),
    children: String(criteria.children),
    rooms: String(criteria.rooms),
  });
}

export function createHotelCatalogApi(config: ApiClientConfig) {
  const http = ky.create({
    prefix: config.baseUrl,
    retry: 0, // TanStack Query owns retries — no multiplicative layers
    ...(config.timeoutMs === undefined ? {} : { timeout: config.timeoutMs }),
  });

  return {
    searchHotels: (criteria: SearchCriteria) =>
      http
        .get("hotels", { searchParams: toSearchParams(criteria) })
        .json(hotelSearchResponseSchema),
    getHotelById: (id: string) =>
      http
        .get(`hotels/${encodeURIComponent(id)}`)
        .json(hotelDetailDtoSchema),
  };
}

export type HotelCatalogApi = ReturnType<typeof createHotelCatalogApi>;

// Reservations transport — same conventions as the catalog client: one ky
// instance per api, retry owned by the caller, every response parsed through
// its wire schema. Returns DTOs (the boundary matrix keeps api-client blind to
// the reservations domain); the app maps DTO→domain via
// @repo/reservations/infrastructure. Errors normalize through the same
// toApiError as the catalog client.
export function createReservationsApi(config: ApiClientConfig) {
  const http = ky.create({
    prefix: config.baseUrl,
    retry: 0, // TanStack Query owns retries — no multiplicative layers
    ...(config.timeoutMs === undefined ? {} : { timeout: config.timeoutMs }),
  });

  return {
    // The customer create-flow posts the full frozen snapshot; the confirmed
    // reservation (with server-minted id / reference / createdAt) comes back.
    createReservation: (request: CreateReservationRequest) =>
      http.post("reservations", { json: request }).json(reservationDtoSchema),
    listReservations: () =>
      http.get("reservations").json(reservationListResponseSchema),
    getReservationById: (id: string) =>
      http
        .get(`reservations/${encodeURIComponent(id)}`)
        .json(reservationDtoSchema),
    // The admin's single write — cancellation-aware: the cancelled reservation
    // comes back with status `cancelled` and its cancellation populated.
    cancelReservation: (id: string, request: CancelReservationRequest) =>
      http
        .post(`reservations/${encodeURIComponent(id)}/cancel`, {
          json: request,
        })
        .json(reservationDtoSchema),
  };
}

export type ReservationsApi = ReturnType<typeof createReservationsApi>;
