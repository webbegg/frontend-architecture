import { describe, expect, it } from "vitest";

import {
  decodeSearchCriteria,
  encodeSearchCriteria,
} from "./search-criteria-codec.js";

const criteria = {
  destination: "Lisbon",
  checkIn: "2026-03-03",
  checkOut: "2026-03-07",
  adults: 2,
  children: 0,
  rooms: 1,
};

describe("search criteria URL codec", () => {
  it("round-trips criteria through query-string params", () => {
    const params = encodeSearchCriteria(criteria);

    // Everything is a string on the URL…
    expect(params).toEqual({
      destination: "Lisbon",
      checkIn: "2026-03-03",
      checkOut: "2026-03-07",
      adults: "2",
      children: "0",
      rooms: "1",
    });
    // …and decoding restores the typed shape exactly.
    expect(decodeSearchCriteria(params)).toEqual(criteria);
  });

  it("returns null for missing or invalid params — the redirect-to-home signal", () => {
    expect(decodeSearchCriteria({})).toBeNull();
    expect(decodeSearchCriteria({ destination: "Lisbon" })).toBeNull();
    expect(
      decodeSearchCriteria({
        ...encodeSearchCriteria(criteria),
        checkOut: "2026-03-01", // before check-in
      }),
    ).toBeNull();
  });
});
