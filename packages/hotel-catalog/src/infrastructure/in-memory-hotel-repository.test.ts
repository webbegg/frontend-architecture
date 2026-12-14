import { describe, expect, it } from "vitest";

import { hotelDetails } from "@repo/fixtures/hotels";

import { toHotelId } from "../domain/hotel.js";
import {
  createInMemoryHotelRepository,
  detailDtoToHotelDetails,
  HotelNotFoundError,
} from "./index.js";

// The catalog is mapped DTO→domain here, as the server's composition root
// does it: the adapter itself never sees the fixtures.
const repository = createInMemoryHotelRepository(
  hotelDetails.map(detailDtoToHotelDetails),
);

const trip = {
  checkIn: "2026-03-03",
  checkOut: "2026-03-07",
  adults: 2,
  children: 0,
  rooms: 1,
};

describe("InMemoryHotelRepository.searchHotels", () => {
  it("matches the destination against the city, case-insensitively", async () => {
    const hotels = await repository.searchHotels({
      ...trip,
      destination: "LISBON",
    });
    expect(hotels.map((h) => h.id).sort()).toEqual([
      "alfama-terrace",
      "belem-riverside",
      "chiado-express",
      "lisboa-plaza",
    ]);
  });

  it("matches the destination against the country", async () => {
    const hotels = await repository.searchHotels({
      ...trip,
      destination: "portugal",
    });
    expect(hotels).toHaveLength(7);
  });

  it("returns an empty list for an unknown destination", async () => {
    expect(
      await repository.searchHotels({ ...trip, destination: "berlin" }),
    ).toEqual([]);
  });

  it("returns full domain hotels (the HTTP layer projects summaries)", async () => {
    const [plaza] = (
      await repository.searchHotels({ ...trip, destination: "lisbon" })
    ).filter((h) => h.id === "lisboa-plaza");
    expect(plaza?.location.address).toBe("Travessa do Salitre 7");
    expect(plaza?.images).toHaveLength(3);
  });
});

describe("InMemoryHotelRepository.getHotelDetails", () => {
  it("returns the hotel and its room types", async () => {
    const { hotel, roomTypes } = await repository.getHotelDetails(
      toHotelId("chiado-express"),
    );
    expect(hotel.name).toBe("Chiado Express");
    expect(roomTypes).toHaveLength(1);
  });

  it("rejects an unknown id with HotelNotFoundError", async () => {
    const error = await repository
      .getHotelDetails(toHotelId("nowhere"))
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(HotelNotFoundError);
    expect((error as HotelNotFoundError).id).toBe("nowhere");
  });
});
