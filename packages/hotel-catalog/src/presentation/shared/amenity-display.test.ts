import { describe, expect, it } from "vitest";

import { AMENITIES } from "../../domain/hotel.js";
import { amenityDisplay } from "./amenity-display.js";

describe("amenityDisplay", () => {
  it("gives every catalog amenity an icon and a human label", () => {
    for (const amenity of AMENITIES) {
      const display = amenityDisplay[amenity];
      expect(display.icon).toBe(amenity); // icon names mirror the amenity union
      expect(display.label.length).toBeGreaterThan(0);
    }
    expect(amenityDisplay.wifi.label).toBe("Wi-Fi");
    expect(amenityDisplay.parking.label).toBe("Parking");
  });
});
