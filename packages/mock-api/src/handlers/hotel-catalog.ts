import { HttpResponse, http } from "msw";

import type { ApiErrorBody } from "@repo/contracts/shared/api-error";
import type { HotelDetailDto } from "@repo/contracts/hotel/hotel-detail";
import type {
  HotelSearchResponse,
  HotelSummaryDto,
} from "@repo/contracts/hotel/hotel-summary";
import { hotelDetails } from "@repo/fixtures/hotels";

import { scenarioResponse } from "../scenarios.js";

// The detail→summary wire projection is view logic, so it stays with the
// handler; the seed itself lives in @repo/fixtures, shared with the real
// server (ADR 0011).
function toHotelSummary(detail: HotelDetailDto): HotelSummaryDto {
  const mainImage = detail.images[0];
  if (mainImage === undefined) {
    throw new Error(`fixture ${detail.id} has no images`);
  }
  return {
    id: detail.id,
    name: detail.name,
    city: detail.location.city,
    country: detail.location.country,
    starRating: detail.starRating,
    mainImage,
    amenities: detail.amenities,
  };
}

// Wildcard origin so one handler set matches both dev ports and Node tests.
export const hotelCatalogHandlers = [
  http.get("*/api/hotels", async ({ request }) => {
    const scenario = await scenarioResponse(request);
    if (scenario) return scenario;

    // ADR 0001: the full six-field query rides the wire, but the catalog
    // filters on destination only — case-insensitive substring on city/country.
    const destination = (
      new URL(request.url).searchParams.get("destination") ?? ""
    ).toLowerCase();
    const body: HotelSearchResponse = {
      hotels: hotelDetails
        .filter(
          (h) =>
            h.location.city.toLowerCase().includes(destination) ||
            h.location.country.toLowerCase().includes(destination),
        )
        .map(toHotelSummary),
    };
    return HttpResponse.json(body);
  }),

  http.get("*/api/hotels/:hotelId", async ({ request, params }) => {
    const scenario = await scenarioResponse(request);
    if (scenario) return scenario;

    const hotel = hotelDetails.find((h) => h.id === params["hotelId"]);
    if (!hotel) {
      // A real state, not just a mock scenario: unknown ids 404 with the envelope.
      const body: ApiErrorBody = {
        code: "not_found",
        message: `No hotel with id "${String(params["hotelId"])}"`,
      };
      return HttpResponse.json(body, { status: 404 });
    }
    return HttpResponse.json(hotel);
  }),
];
