import { describe, expect, it } from "vitest";

import { amenitySchema } from "./amenity.js";

describe("amenitySchema", () => {
  it("accepts exactly the six catalog amenities and nothing else", () => {
    for (const amenity of [
      "wifi",
      "pool",
      "spa",
      "parking",
      "gym",
      "restaurant",
    ]) {
      expect(amenitySchema.parse(amenity)).toBe(amenity);
    }

    // Free text is banned — Amenity is a contracts-level union (CONTEXT.md).
    expect(amenitySchema.safeParse("sauna").success).toBe(false);
    expect(amenitySchema.safeParse("WiFi").success).toBe(false);
  });
});
