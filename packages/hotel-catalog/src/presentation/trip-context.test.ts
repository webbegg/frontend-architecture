import { describe, expect, it } from "vitest";

import { formatTripContext } from "./trip-context.js";

describe("formatTripContext", () => {
  it("renders the spec's echo line: dates, adults, rooms", () => {
    expect(
      formatTripContext({
        destination: "Lisbon",
        checkIn: "2026-03-03",
        checkOut: "2026-03-07",
        adults: 2,
        children: 0,
        rooms: 1,
      }),
    ).toBe("Mar 3 – Mar 7 · 2 adults · 1 room");
  });

  it("pluralizes and includes children only when present", () => {
    expect(
      formatTripContext({
        destination: "Porto",
        checkIn: "2026-11-28",
        checkOut: "2026-12-02",
        adults: 1,
        children: 1,
        rooms: 2,
      }),
    ).toBe("Nov 28 – Dec 2 · 1 adult · 1 child · 2 rooms");

    expect(
      formatTripContext({
        destination: "Barcelona",
        checkIn: "2026-07-01",
        checkOut: "2026-07-08",
        adults: 3,
        children: 2,
        rooms: 2,
      }),
    ).toBe("Jul 1 – Jul 8 · 3 adults · 2 children · 2 rooms");
  });
});
