import { describe, expect, it } from "vitest";

import { createHotelCatalogApi } from "@repo/api-client";

import { toHotelId } from "../domain/hotel.js";
import { createHttpHotelRepository } from "../infrastructure/index.js";
import { createGetHotelDetails, createSearchHotels } from "./index.js";

const repository = createHttpHotelRepository(
  createHotelCatalogApi({ baseUrl: "http://api.test/api" }),
);
const searchHotels = createSearchHotels(repository);
const getHotelDetails = createGetHotelDetails(repository);

const criteria = (destination: string) => ({
  destination,
  checkIn: "2026-03-03",
  checkOut: "2026-03-07",
  adults: 2,
  children: 0,
  rooms: 1,
});

describe("SearchHotels", () => {
  it("matches destination as a case-insensitive substring of city or country (ADR 0001)", async () => {
    // Country match: all 7 Portuguese hotels, Lisbon and Porto alike.
    const portugal = await searchHotels(criteria("PORTUGAL"));
    expect(portugal).toHaveLength(7);
    expect(portugal.map((h) => h.location.city)).toContain("Porto");

    // Substring match: "celo" hits Barcelona.
    const celo = await searchHotels(criteria("celo"));
    expect(celo.map((h) => h.location.city)).toEqual([
      "Barcelona",
      "Barcelona",
      "Barcelona",
    ]);
  });

  it("returns an empty list for an unmatched destination — a first-class state", async () => {
    expect(await searchHotels(criteria("berlin"))).toEqual([]);
  });
});

describe("GetHotelDetails", () => {
  it("loads the hotel and its room types by id", async () => {
    const details = await getHotelDetails(toHotelId("chiado-express"));
    expect(details.hotel.name).toBe("Chiado Express");
    expect(details.roomTypes).toHaveLength(1);
  });
});
