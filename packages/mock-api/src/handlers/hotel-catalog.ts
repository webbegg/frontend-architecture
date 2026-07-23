import { HttpResponse, http } from "msw";

import type { ApiErrorBody } from "@repo/contracts/shared/api-error";
import type { HotelSearchResponse } from "@repo/contracts/hotel/hotel-summary";

import { hotelDetails, toHotelSummary } from "../fixtures/hotels.js";
import { scenarioResponse } from "../scenarios.js";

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
