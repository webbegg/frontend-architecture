import ky, { HTTPError, SchemaValidationError, TimeoutError } from "ky";

import { hotelDetailDtoSchema } from "@repo/contracts/hotel/hotel-detail";
import { hotelSearchResponseSchema } from "@repo/contracts/hotel/hotel-summary";
import type { SearchCriteria } from "@repo/contracts/hotel/search-criteria";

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
