import { describe, expect, it } from "vitest";

import { searchCriteriaSchema } from "./search-criteria.js";

describe("searchCriteriaSchema", () => {
  it("accepts a complete six-field criteria", () => {
    const result = searchCriteriaSchema.parse({
      destination: "Lisbon",
      checkIn: "2026-03-03",
      checkOut: "2026-03-07",
      adults: 2,
      children: 0,
      rooms: 1,
    });

    expect(result).toEqual({
      destination: "Lisbon",
      checkIn: "2026-03-03",
      checkOut: "2026-03-07",
      adults: 2,
      children: 0,
      rooms: 1,
    });
  });

  it("coerces URL string params into the same shape as typed input", () => {
    const result = searchCriteriaSchema.parse({
      destination: "Lisbon",
      checkIn: "2026-03-03",
      checkOut: "2026-03-07",
      adults: "2",
      children: "0",
      rooms: "1",
    });

    expect(result).toEqual({
      destination: "Lisbon",
      checkIn: "2026-03-03",
      checkOut: "2026-03-07",
      adults: 2,
      children: 0,
      rooms: 1,
    });
  });

  it("rejects dates that are not ISO-8601 YYYY-MM-DD strings", () => {
    for (const checkIn of ["03/03/2026", "2026-3-3", "2026-03-03T00:00:00Z"]) {
      const result = searchCriteriaSchema.safeParse({
        destination: "Lisbon",
        checkIn,
        checkOut: "2026-03-07",
        adults: 2,
        children: 0,
        rooms: 1,
      });

      expect(result.success).toBe(false);
    }
  });

  it("trims destination and rejects fewer than 2 remaining characters", () => {
    const base = {
      checkIn: "2026-03-03",
      checkOut: "2026-03-07",
      adults: 2,
      children: 0,
      rooms: 1,
    };

    const trimmed = searchCriteriaSchema.parse({
      ...base,
      destination: "  Lisbon  ",
    });
    expect(trimmed.destination).toBe("Lisbon");

    for (const destination of ["", "L", "  L  "]) {
      expect(
        searchCriteriaSchema.safeParse({ ...base, destination }).success,
      ).toBe(false);
    }
  });

  it("rejects out-of-bounds or fractional occupancy values", () => {
    const base = {
      destination: "Lisbon",
      checkIn: "2026-03-03",
      checkOut: "2026-03-07",
      adults: 2,
      children: 0,
      rooms: 1,
    };

    const invalid = [
      { adults: 0 },
      { adults: 1.5 },
      { children: -1 },
      { rooms: 0 },
    ];
    for (const overrides of invalid) {
      expect(
        searchCriteriaSchema.safeParse({ ...base, ...overrides }).success,
      ).toBe(false);
    }
  });

  it("rejects a check-out on or before check-in, blaming checkOut", () => {
    const base = {
      destination: "Lisbon",
      adults: 2,
      children: 0,
      rooms: 1,
    };

    for (const checkOut of ["2026-03-03", "2026-03-01"]) {
      const result = searchCriteriaSchema.safeParse({
        ...base,
        checkIn: "2026-03-03",
        checkOut,
      });

      expect(result.success).toBe(false);
      expect(result.error?.issues[0]?.path).toEqual(["checkOut"]);
    }
  });
});
