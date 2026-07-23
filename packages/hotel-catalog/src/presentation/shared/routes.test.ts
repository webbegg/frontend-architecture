import { describe, expect, it } from "vitest";

import { toHotelId } from "../../domain/hotel.js";
import { hotelCatalogRoutes, hotelDetailsPath } from "./routes.js";

describe("route contracts", () => {
  it("pins the three slice routes", () => {
    expect(hotelCatalogRoutes).toEqual({
      home: "/",
      search: "/search",
      hotelDetails: "/hotels/:hotelId",
    });
  });

  it("builds a concrete details path with the id encoded", () => {
    expect(hotelDetailsPath(toHotelId("lisboa-plaza"))).toBe(
      "/hotels/lisboa-plaza",
    );
    expect(hotelDetailsPath(toHotelId("weird id/1"))).toBe(
      "/hotels/weird%20id%2F1",
    );
  });
});
