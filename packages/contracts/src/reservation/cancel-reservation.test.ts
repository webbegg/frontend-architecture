import { describe, expect, it } from "vitest";

import { cancelReservationRequestSchema } from "./cancel-reservation.js";

describe("cancelReservationRequestSchema", () => {
  it("accepts a non-empty reason", () => {
    expect(
      cancelReservationRequestSchema.parse({ reason: "Guest changed plans" }),
    ).toEqual({ reason: "Guest changed plans" });
  });

  it("rejects a blank reason — the admin must say why", () => {
    expect(cancelReservationRequestSchema.safeParse({ reason: "   " }).success)
      .toBe(false);
    expect(cancelReservationRequestSchema.safeParse({}).success).toBe(false);
  });
});
