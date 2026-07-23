import { HttpResponse, delay, http } from "msw";
import { describe, expect, it } from "vitest";

import { createHotelCatalogApi, toApiError } from "./index.js";
import { server } from "./test/server.js";

const BASE_URL = "http://api.test/api";

const criteria = {
  destination: "Lisbon",
  checkIn: "2026-03-03",
  checkOut: "2026-03-07",
  adults: 2,
  children: 0,
  rooms: 1,
};

const detail = {
  id: "lisboa-plaza",
  name: "Lisboa Plaza",
  location: {
    city: "Lisbon",
    country: "Portugal",
    address: "Travessa do Salitre 7",
  },
  description: "A quiet classic off Avenida da Liberdade.",
  starRating: 4,
  amenities: ["wifi", "pool"],
  images: ["/images/hotels/lisboa-plaza/main.jpg"],
  roomTypes: [
    {
      id: "lisboa-plaza-deluxe-double",
      hotelId: "lisboa-plaza",
      name: "Deluxe Double",
      description: "Street-facing double with a writing desk.",
      maxOccupancy: 2,
      bedConfig: "1 king",
    },
  ],
};

const summary = {
  id: "lisboa-plaza",
  name: "Lisboa Plaza",
  city: "Lisbon",
  country: "Portugal",
  starRating: 4,
  mainImage: "/images/hotels/lisboa-plaza/main.jpg",
  amenities: ["wifi", "pool"],
};

describe("createHotelCatalogApi", () => {
  it("searchHotels carries all six criteria on the wire and returns the parsed envelope", async () => {
    let requestedUrl: URL | undefined;
    server.use(
      http.get("*/api/hotels", ({ request }) => {
        requestedUrl = new URL(request.url);
        return HttpResponse.json({ hotels: [summary] });
      }),
    );

    const api = createHotelCatalogApi({ baseUrl: BASE_URL });
    const response = await api.searchHotels(criteria);

    expect(response).toEqual({ hotels: [summary] });
    expect(Object.fromEntries(requestedUrl!.searchParams)).toEqual({
      destination: "Lisbon",
      checkIn: "2026-03-03",
      checkOut: "2026-03-07",
      adults: "2",
      children: "0",
      rooms: "1",
    });
  });

  it("getHotelById returns the parsed detail and URL-encodes the id", async () => {
    let requestedPath: string | undefined;
    server.use(
      http.get("*/api/hotels/:hotelId", ({ request }) => {
        requestedPath = new URL(request.url).pathname;
        return HttpResponse.json(detail);
      }),
    );

    const api = createHotelCatalogApi({ baseUrl: BASE_URL });
    const response = await api.getHotelById("lisboa plaza/9");

    expect(response).toEqual(detail);
    expect(requestedPath).toBe("/api/hotels/lisboa%20plaza%2F9");
  });
});

describe("toApiError", () => {
  it("maps a malformed 2xx payload to a validation error with issues", async () => {
    server.use(
      http.get("*/api/hotels", () =>
        HttpResponse.json({ hotels: [{ id: "lisboa-plaza" }] }),
      ),
    );

    const api = createHotelCatalogApi({ baseUrl: BASE_URL });
    const error = await api.searchHotels(criteria).then(
      () => {
        throw new Error("expected searchHotels to reject");
      },
      (raw: unknown) => toApiError(raw),
    );

    expect(error.kind).toBe("validation");
    if (error.kind === "validation") {
      expect(error.issues.length).toBeGreaterThan(0);
    }
  });

  it("maps a 404 to an http error carrying the parsed envelope body", async () => {
    server.use(
      http.get("*/api/hotels/:hotelId", () =>
        HttpResponse.json(
          { code: "not_found", message: "No such hotel" },
          { status: 404 },
        ),
      ),
    );

    const api = createHotelCatalogApi({ baseUrl: BASE_URL });
    const error = await api.getHotelById("nowhere-inn").then(
      () => {
        throw new Error("expected getHotelById to reject");
      },
      (raw: unknown) => toApiError(raw),
    );

    expect(error).toEqual({
      kind: "http",
      status: 404,
      body: { code: "not_found", message: "No such hotel" },
    });
  });

  it("maps an exceeded deadline to a timeout error", async () => {
    server.use(
      http.get("*/api/hotels", async () => {
        await delay("infinite");
        return HttpResponse.json({ hotels: [] });
      }),
    );

    const api = createHotelCatalogApi({ baseUrl: BASE_URL, timeoutMs: 50 });
    const error = await api.searchHotels(criteria).then(
      () => {
        throw new Error("expected searchHotels to reject");
      },
      (raw: unknown) => toApiError(raw),
    );

    expect(error).toEqual({ kind: "timeout" });
  });

  it("maps a connection failure to a network error with its cause", async () => {
    server.use(http.get("*/api/hotels", () => HttpResponse.error()));

    const api = createHotelCatalogApi({ baseUrl: BASE_URL });
    const error = await api.searchHotels(criteria).then(
      () => {
        throw new Error("expected searchHotels to reject");
      },
      (raw: unknown) => toApiError(raw),
    );

    expect(error.kind).toBe("network");
    if (error.kind === "network") {
      expect(error.cause).toBeInstanceOf(Error);
    }
  });
});
