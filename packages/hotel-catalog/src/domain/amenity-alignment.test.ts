import { describe, expect, it } from "vitest";

import { amenitySchema } from "@repo/contracts/hotel/amenity";

import { AMENITIES } from "./hotel.js";

describe("amenity unions", () => {
  it("domain and contracts amenity unions stay aligned", () => {
    // Deliberately parallel unions (§5): domain never imports contracts, so
    // this pin is the only thing keeping them from drifting apart.
    expect([...amenitySchema.options].sort()).toEqual([...AMENITIES].sort());
  });
});
