import { describe, expect, it } from "vitest";

import { createHotelCatalogApi } from "@repo/api-client";

import { toHotelId } from "../../domain/hotel.js";
import { createHttpHotelRepository } from "../../infrastructure/index.js";
import {
  createGetHotelDetails,
  createSearchHotels,
} from "../../application/index.js";
import { createHotelQueries, hotelKeys } from "./queries.js";

const repository = createHttpHotelRepository(
  createHotelCatalogApi({ baseUrl: "http://api.test/api" }),
);
const queries = createHotelQueries({
  searchHotels: createSearchHotels(repository),
  getHotelDetails: createGetHotelDetails(repository),
});

const criteria = {
  destination: "lisbon",
  checkIn: "2026-03-03",
  checkOut: "2026-03-07",
  adults: 2,
  children: 0,
  rooms: 1,
};

describe("hotelKeys", () => {
  it("nests keys per the prompt's shape", () => {
    expect(hotelKeys.all).toEqual(["hotels"]);
    expect(hotelKeys.searches()).toEqual(["hotels", "search"]);
    expect(hotelKeys.search(criteria)).toEqual(["hotels", "search", criteria]);
    expect(hotelKeys.details()).toEqual(["hotels", "detail"]);
    expect(hotelKeys.detail(toHotelId("lisboa-plaza"))).toEqual([
      "hotels",
      "detail",
      "lisboa-plaza",
    ]);
  });
});

describe("createHotelQueries", () => {
  it("search options carry the full-criteria key and fetch through the use-case", async () => {
    const options = queries.search(criteria);

    expect(options.queryKey).toEqual(hotelKeys.search(criteria));
    expect(options.staleTime).toBe(30_000);

    const hotels = await options.queryFn();
    expect(hotels).toHaveLength(4);
  });

  it("detail options key by id and load the details", async () => {
    const options = queries.detail(toHotelId("lisboa-plaza"));

    expect(options.queryKey).toEqual(["hotels", "detail", "lisboa-plaza"]);
    expect(options.staleTime).toBe(60_000);

    const details = await options.queryFn();
    expect(details.hotel.name).toBe("Lisboa Plaza");
  });

  it("normalizes failures so every query error IS an ApiError (§10)", async () => {
    const options = queries.detail(toHotelId("no-such-hotel"));

    const error: unknown = await options.queryFn().then(
      () => {
        throw new Error("expected queryFn to reject");
      },
      (raw: unknown) => raw,
    );

    // 404 is a real state — ErrorState branches to its not-found flavor on this.
    expect(error).toEqual({
      kind: "http",
      status: 404,
      body: { code: "not_found", message: 'No hotel with id "no-such-hotel"' },
    });
  });
});
