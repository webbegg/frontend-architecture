import { describe, expect, it } from "vitest";

import { hotelIdSchema, roomTypeIdSchema } from "./ids.js";

describe("id schemas", () => {
  it("accept readable slugs and reject empty strings", () => {
    expect(hotelIdSchema.parse("lisboa-plaza")).toBe("lisboa-plaza");
    expect(roomTypeIdSchema.parse("lisboa-plaza-deluxe-double")).toBe(
      "lisboa-plaza-deluxe-double",
    );

    expect(hotelIdSchema.safeParse("").success).toBe(false);
    expect(roomTypeIdSchema.safeParse("").success).toBe(false);
  });
});
