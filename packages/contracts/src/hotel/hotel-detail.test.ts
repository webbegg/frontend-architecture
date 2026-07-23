import { describe, expect, it } from "vitest";

import { hotelDetailDtoSchema } from "./hotel-detail.js";

const validDetail = {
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

describe("hotelDetailDtoSchema", () => {
  it("accepts a valid detail with embedded room types", () => {
    expect(hotelDetailDtoSchema.parse(validDetail)).toEqual(validDetail);
  });

  it("requires at least one image and one room type", () => {
    expect(
      hotelDetailDtoSchema.safeParse({ ...validDetail, images: [] }).success,
    ).toBe(false);
    expect(
      hotelDetailDtoSchema.safeParse({ ...validDetail, roomTypes: [] })
        .success,
    ).toBe(false);
  });

  it("requires a full location and positive integer max occupancy", () => {
    expect(
      hotelDetailDtoSchema.safeParse({
        ...validDetail,
        location: { city: "Lisbon", country: "Portugal" },
      }).success,
    ).toBe(false);
    for (const maxOccupancy of [0, 2.5]) {
      expect(
        hotelDetailDtoSchema.safeParse({
          ...validDetail,
          roomTypes: [{ ...validDetail.roomTypes[0], maxOccupancy }],
        }).success,
      ).toBe(false);
    }
  });
});
