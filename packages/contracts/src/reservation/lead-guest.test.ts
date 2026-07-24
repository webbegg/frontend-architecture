import { describe, expect, it } from "vitest";

import { leadGuestDtoSchema } from "./lead-guest.js";

const validGuest = {
  fullName: "Ana Ferreira",
  email: "ana@example.com",
  phone: "+351 912 345 678",
};

describe("leadGuestDtoSchema", () => {
  it("accepts a valid lead guest", () => {
    expect(leadGuestDtoSchema.parse(validGuest)).toEqual(validGuest);
  });

  it("validates the email shape at the contract boundary", () => {
    expect(
      leadGuestDtoSchema.safeParse({ ...validGuest, email: "not-an-email" })
        .success,
    ).toBe(false);
  });

  it("rejects a blank name or phone", () => {
    expect(
      leadGuestDtoSchema.safeParse({ ...validGuest, fullName: "  " }).success,
    ).toBe(false);
    expect(
      leadGuestDtoSchema.safeParse({ ...validGuest, phone: "" }).success,
    ).toBe(false);
  });
});
