import { describe, expect, it } from "vitest";

import { createHotelCatalogApi } from "@repo/api-client";

import { toHotelId } from "../domain/hotel.js";
import { createHttpHotelRepository } from "./index.js";

// Talks real HTTP to the @repo/mock-api fixtures (vitest.setup.ts).
const repository = createHttpHotelRepository(
  createHotelCatalogApi({ baseUrl: "http://api.test/api" }),
);

const criteria = {
  destination: "lisbon",
  checkIn: "2026-03-03",
  checkOut: "2026-03-07",
  adults: 2,
  children: 0,
  rooms: 1,
};

describe("HttpHotelRepository.searchHotels", () => {
  it("maps the Lisbon fixture summaries into domain hotels", async () => {
    const hotels = await repository.searchHotels(criteria);

    expect(hotels.map((h) => h.id).sort()).toEqual([
      "alfama-terrace",
      "belem-riverside",
      "chiado-express",
      "lisboa-plaza",
    ]);

    const plaza = hotels.find((h) => h.id === "lisboa-plaza");
    expect(plaza).toEqual({
      id: "lisboa-plaza",
      name: "Lisboa Plaza",
      location: { city: "Lisbon", country: "Portugal", address: "" },
      description: "",
      starRating: 4,
      amenities: ["wifi", "pool", "restaurant"],
      images: ["/images/hotels/lisboa-plaza-1.svg"],
    });
  });
});

describe("HttpHotelRepository.getHotelDetails", () => {
  it("maps the detail fixture into a domain hotel plus its room types", async () => {
    const { hotel, roomTypes } = await repository.getHotelDetails(
      toHotelId("lisboa-plaza"),
    );

    expect(hotel).toEqual({
      id: "lisboa-plaza",
      name: "Lisboa Plaza",
      location: {
        city: "Lisbon",
        country: "Portugal",
        address: "Travessa do Salitre 7",
      },
      description:
        "A quiet classic just off Avenida da Liberdade, with a leafy courtyard and an unhurried breakfast room.",
      starRating: 4,
      amenities: ["wifi", "pool", "restaurant"],
      images: [
        "/images/hotels/lisboa-plaza-1.svg",
        "/images/hotels/lisboa-plaza-2.svg",
        "/images/hotels/lisboa-plaza-3.svg",
      ],
    });

    expect(roomTypes).toEqual([
      {
        id: "lisboa-plaza-deluxe-double",
        hotelId: "lisboa-plaza",
        name: "Deluxe Double",
        description: "Street-facing double with a writing desk.",
        maxOccupancy: 2,
        bedConfig: "1 king",
      },
      {
        id: "lisboa-plaza-courtyard-twin",
        hotelId: "lisboa-plaza",
        name: "Courtyard Twin",
        description:
          "Overlooks the inner courtyard; the quietest rooms in the house.",
        maxOccupancy: 2,
        bedConfig: "2 twins",
      },
    ]);
  });
});
