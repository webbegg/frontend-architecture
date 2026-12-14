import { resolve } from "node:path";
import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

import { boundariesConfig } from "./boundaries.js";

const ROOT = resolve(import.meta.dirname, "../..");

const eslint = new ESLint({
  cwd: ROOT,
  overrideConfigFile: true,
  baseConfig: boundariesConfig,
});

// Lint a virtual file at `path` (repo-relative) containing `code`; return the
// error messages. The file doesn't exist on disk — element classification is
// path-based — but every import target resolves (or fails) for real.
async function lint(path, code) {
  const [result] = await eslint.lintText(code, {
    filePath: resolve(ROOT, path),
  });
  return result.messages.filter((m) => m.severity === 2);
}

async function expectBanned(path, code) {
  const errors = await lint(path, code);
  expect(errors.length, `expected a lint error for: ${code}`).toBeGreaterThan(
    0,
  );
}

// RED tests — the matrix must FAIL each banned edge, whatever rule fires.
describe("boundary red tests — banned edges", () => {
  it("domain → react", () =>
    expectBanned(
      "packages/hotel-catalog/src/domain/evil.ts",
      'import { useState } from "react";\nexport const x = useState;\n',
    ));

  it("domain → vue", () =>
    expectBanned(
      "packages/hotel-catalog/src/domain/evil.ts",
      'import { ref } from "vue";\nexport const x = ref;\n',
    ));

  it("presentation → react (framework code stays out of the context)", () =>
    expectBanned(
      "packages/hotel-catalog/src/presentation/evil.ts",
      'import { useState } from "react";\nexport const x = useState;\n',
    ));

  it("presentation → vue", () =>
    expectBanned(
      "packages/hotel-catalog/src/presentation/evil.ts",
      'import { ref } from "vue";\nexport const x = ref;\n',
    ));

  it("@repo/ui → react (merged kit is framework-free)", () =>
    expectBanned(
      "packages/ui/src/evil.ts",
      'import { useState } from "react";\nexport const x = useState;\n',
    ));

  // app-ui is the blind kit: no screens, no hotel-catalog, no contracts.
  it("app-ui → hotel-catalog domain", () =>
    expectBanned(
      "apps/react-booking/src/ui/evil.ts",
      'import type { HotelId } from "@repo/hotel-catalog/domain";\nexport type X = HotelId;\n',
    ));

  it("app-ui → @repo/contracts", () =>
    expectBanned(
      "apps/react-booking/src/ui/evil.ts",
      'import { hotelIdSchema } from "@repo/contracts/hotel/ids";\nexport const x = hotelIdSchema;\n',
    ));

  // app-screens reaches app-ui + presentation + domain, never @repo/ui or the
  // application layer.
  it("app-screens → @repo/ui", () =>
    expectBanned(
      "apps/react-booking/src/screens/evil.ts",
      'import { buttonRecipe } from "@repo/ui/recipes";\nexport const x = buttonRecipe;\n',
    ));

  it("app-screens → application layer", () =>
    expectBanned(
      "apps/react-booking/src/screens/evil.ts",
      'import { createSearchHotels } from "@repo/hotel-catalog/application";\nexport const x = createSearchHotels;\n',
    ));

  it("app → app (cross-app relative traversal)", () =>
    expectBanned(
      "apps/react-booking/src/evil.ts",
      'import { queries } from "../../vue-booking/src/bootstrap/dependencies.js";\nexport const x = queries;\n',
    ));

  it("deep import bypassing a package's exports", () =>
    expectBanned(
      "apps/react-booking/src/ui/evil.ts",
      'import { buttonRecipe } from "@repo/ui/src/recipes.ts";\nexport const x = buttonRecipe;\n',
    ));

  it("api-client → mock-api", () =>
    expectBanned(
      "packages/api-client/src/evil.ts",
      'import { server } from "@repo/mock-api/node";\nexport const x = server;\n',
    ));

  // @repo/fixtures is seed data over the wire schemas (ADR 0011): contracts
  // only, never the mock it feeds.
  it("fixtures → mock-api", () =>
    expectBanned(
      "packages/fixtures/src/evil.ts",
      'import { server } from "@repo/mock-api/node";\nexport const x = server;\n',
    ));

  it("fixtures → api-client", () =>
    expectBanned(
      "packages/fixtures/src/evil.ts",
      'import { createHotelCatalogApi } from "@repo/api-client";\nexport const x = createHotelCatalogApi;\n',
    ));

  // app-api is the server driver (ADR 0010): the origin, not a client, and
  // blind to the mock, the design system and the presentation layer.
  it("app-api → api-client", () =>
    expectBanned(
      "apps/api/src/evil.ts",
      'import { createReservationsApi } from "@repo/api-client";\nexport const x = createReservationsApi;\n',
    ));

  it("app-api → mock-api", () =>
    expectBanned(
      "apps/api/src/evil.ts",
      'import { server } from "@repo/mock-api/node";\nexport const x = server;\n',
    ));

  it("app-api → @repo/ui", () =>
    expectBanned(
      "apps/api/src/evil.ts",
      'import { buttonRecipe } from "@repo/ui/recipes";\nexport const x = buttonRecipe;\n',
    ));

  it("app-api → presentation", () =>
    expectBanned(
      "apps/api/src/evil.ts",
      'import { apiErrorToDisplay } from "@repo/reservations/presentation";\nexport const x = apiErrorToDisplay;\n',
    ));

  it("app-api → mock-api, even from a src/bootstrap folder", () =>
    expectBanned(
      "apps/api/src/bootstrap/evil.ts",
      'import { server } from "@repo/mock-api/node";\nexport const x = server;\n',
    ));

  it("app-api → zod (validation goes through the contract schemas)", () =>
    expectBanned(
      "apps/api/src/evil.ts",
      'import { z } from "zod";\nexport const x = z;\n',
    ));

  it("infrastructure → fixtures (adapters take injected seed)", () =>
    expectBanned(
      "packages/reservations/src/infrastructure/evil.ts",
      'import { seedReservations } from "@repo/fixtures/reservations";\nexport const x = seedReservations;\n',
    ));
});

describe("boundary red tests — apps stay thin (external bans)", () => {
  it("app → ky", () =>
    expectBanned(
      "apps/react-booking/src/evil.ts",
      'import ky from "ky";\nexport const x = ky;\n',
    ));

  it("app → zod", () =>
    expectBanned(
      "apps/vue-booking/src/evil.ts",
      'import { z } from "zod";\nexport const x = z;\n',
    ));

  it("app → msw", () =>
    expectBanned(
      "apps/react-booking/src/evil.ts",
      'import { setupWorker } from "msw/browser";\nexport const x = setupWorker;\n',
    ));
});

describe("boundary green controls", () => {
  it("fixtures → contracts + zod is allowed", async () => {
    const errors = await lint(
      "packages/fixtures/src/ok.ts",
      [
        'import { z } from "zod";',
        'import { hotelDetailDtoSchema } from "@repo/contracts/hotel/hotel-detail";',
        "export const x = [z, hotelDetailDtoSchema];",
        "",
      ].join("\n"),
    );
    expect(errors).toEqual([]);
  });

  it("app-api → domain, application, infrastructure, contracts, fixtures and hono is allowed", async () => {
    const errors = await lint(
      "apps/api/src/ok.ts",
      [
        'import { Hono } from "hono";',
        'import { serve } from "@hono/node-server";',
        'import { toReservationId } from "@repo/reservations/domain";',
        'import { createCancelReservation } from "@repo/reservations/application";',
        'import { toReservationDto } from "@repo/reservations/infrastructure";',
        'import { searchCriteriaSchema } from "@repo/contracts/hotel/search-criteria";',
        'import { hotelDetails } from "@repo/fixtures/hotels";',
        "export const x = [Hono, serve, toReservationId, createCancelReservation, toReservationDto, searchCriteriaSchema, hotelDetails];",
        "",
      ].join("\n"),
    );
    expect(errors).toEqual([]);
  });

  it("mock-api → fixtures is allowed", async () => {
    const errors = await lint(
      "packages/mock-api/src/ok.ts",
      'import { hotelDetails } from "@repo/fixtures/hotels";\nexport const x = hotelDetails;\n',
    );
    expect(errors).toEqual([]);
  });

  it("application → same-context domain is allowed", async () => {
    const errors = await lint(
      "packages/hotel-catalog/src/application/ok.ts",
      'import { toHotelId } from "../domain/hotel.js";\nexport const x = toHotelId;\n',
    );
    expect(errors).toEqual([]);
  });

  it("app-ui → @repo/ui + own framework is allowed", async () => {
    const errors = await lint(
      "apps/react-booking/src/ui/ok.ts",
      'import { buttonRecipe } from "@repo/ui/recipes";\nimport { useState } from "react";\nexport const x = [buttonRecipe, useState];\n',
    );
    expect(errors).toEqual([]);
  });

  it("app-screens → app-ui + presentation + domain is allowed", async () => {
    const errors = await lint(
      "apps/react-booking/src/screens/ok.ts",
      [
        'import { Button } from "../ui";',
        'import { encodeSearchCriteria } from "@repo/hotel-catalog/presentation";',
        'import { toHotelId } from "@repo/hotel-catalog/domain";',
        "export const x = [Button, encodeSearchCriteria, toHotelId];",
        "",
      ].join("\n"),
    );
    expect(errors).toEqual([]);
  });
});
