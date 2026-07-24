import { describe, expect, it } from "vitest";

import { moneyDtoSchema } from "./money.js";

describe("moneyDtoSchema", () => {
  it("accepts an integer minor-unit EUR amount", () => {
    expect(moneyDtoSchema.parse({ amountMinorUnits: 18000, currency: "EUR" }))
      .toEqual({ amountMinorUnits: 18000, currency: "EUR" });
  });

  it("rejects fractional minor units — money math never touches floats", () => {
    expect(
      moneyDtoSchema.safeParse({ amountMinorUnits: 180.5, currency: "EUR" })
        .success,
    ).toBe(false);
  });

  it("rejects a negative rate and a currency outside the closed union", () => {
    expect(
      moneyDtoSchema.safeParse({ amountMinorUnits: -1, currency: "EUR" })
        .success,
    ).toBe(false);
    expect(
      moneyDtoSchema.safeParse({ amountMinorUnits: 18000, currency: "USD" })
        .success,
    ).toBe(false);
  });
});
