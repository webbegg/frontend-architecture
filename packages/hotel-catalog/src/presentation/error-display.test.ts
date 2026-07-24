import { describe, expect, it } from "vitest";

import { apiErrorToDisplay } from "./error-display.js";

describe("apiErrorToDisplay", () => {
  it("gives a 404 its own not-found flavor and copy", () => {
    const display = apiErrorToDisplay({
      kind: "http",
      status: 404,
      body: { code: "not_found", message: "whatever the wire said" },
    });

    expect(display.flavor).toBe("not-found");
    expect(display.title).toBe("Hotel not found");
    expect(display.message).toBe(
      "We couldn't find that hotel. It may have been removed from the catalog.",
    );
  });

  it("treats every other ApiError as the generic failure flavor", () => {
    for (const error of [
      { kind: "http", status: 500, body: null },
      { kind: "validation", issues: [] },
      { kind: "timeout" },
      { kind: "network", cause: new Error("boom") },
    ] as const) {
      const display = apiErrorToDisplay(error);
      expect(display.flavor).toBe("generic");
      expect(display.title).toBe("Something went wrong");
      expect(display.message.length).toBeGreaterThan(0);
    }
  });
});
