import { describe, expect, it } from "vitest";

import { apiErrorBodySchema } from "./api-error.js";

describe("apiErrorBodySchema", () => {
  it("parses the error envelope and rejects unknown codes", () => {
    expect(
      apiErrorBodySchema.parse({ code: "not_found", message: "No such hotel" }),
    ).toEqual({ code: "not_found", message: "No such hotel" });
    expect(
      apiErrorBodySchema.parse({ code: "internal", message: "Boom" }),
    ).toEqual({ code: "internal", message: "Boom" });

    // Closed for the slice — widening is a contract change.
    expect(
      apiErrorBodySchema.safeParse({ code: "teapot", message: "418" }).success,
    ).toBe(false);
  });
});
