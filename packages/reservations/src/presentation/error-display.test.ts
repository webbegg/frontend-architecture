import { describe, expect, it } from "vitest";

import type { ApiError } from "@repo/api-client";

import { apiErrorToDisplay } from "./error-display.js";

describe("apiErrorToDisplay", () => {
  it("gives a 404 its own not-found flavor and copy", () => {
    const error: ApiError = { kind: "http", status: 404, body: null };
    expect(apiErrorToDisplay(error)).toEqual({
      flavor: "not-found",
      title: "Reservation not found",
      message: "We couldn't find that reservation. It may have been removed.",
    });
  });

  it("collapses everything else to the generic flavor", () => {
    const cases: ApiError[] = [
      { kind: "http", status: 500, body: null },
      { kind: "timeout" },
      { kind: "network", cause: new Error("offline") },
      { kind: "validation", issues: [] },
    ];
    for (const error of cases) {
      expect(apiErrorToDisplay(error).flavor).toBe("generic");
    }
  });
});
