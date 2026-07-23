import { describe, expect, it } from "vitest";

import {
  hotelSearchResponseSchema,
  hotelSummaryDtoSchema,
} from "./hotel-summary.js";

const validSummary = {
  id: "lisboa-plaza",
  name: "Lisboa Plaza",
  city: "Lisbon",
  country: "Portugal",
  starRating: 4,
  mainImage: "/images/hotels/lisboa-plaza/main.jpg",
  amenities: ["wifi", "pool"],
};

describe("hotelSummaryDtoSchema", () => {
  it("accepts a valid summary", () => {
    expect(hotelSummaryDtoSchema.parse(validSummary)).toEqual(validSummary);
  });

  it("rejects star ratings outside the official 1-5 class", () => {
    for (const starRating of [0, 6, 3.5]) {
      expect(
        hotelSummaryDtoSchema.safeParse({ ...validSummary, starRating })
          .success,
      ).toBe(false);
    }
  });

  it("rejects amenities outside the closed union", () => {
    expect(
      hotelSummaryDtoSchema.safeParse({
        ...validSummary,
        amenities: ["wifi", "sauna"],
      }).success,
    ).toBe(false);
  });
});

describe("hotelSearchResponseSchema", () => {
  it("wraps summaries in a hotels envelope; an empty list is valid", () => {
    expect(
      hotelSearchResponseSchema.parse({ hotels: [validSummary] }).hotels,
    ).toHaveLength(1);
    // Zero results is a first-class renderable state.
    expect(hotelSearchResponseSchema.parse({ hotels: [] })).toEqual({
      hotels: [],
    });
    // A bare array is not the contract — the envelope leaves room for pagination.
    expect(hotelSearchResponseSchema.safeParse([validSummary]).success).toBe(
      false,
    );
  });
});
