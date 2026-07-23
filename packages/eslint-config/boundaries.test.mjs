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
  expect(errors.length, `expected a lint error for: ${code}`).toBeGreaterThan(0);
}

// §15 row 3: 6 banned edges + 3 external bans + 1 green control. These tests
// are RED tests — the matrix must fail each banned edge, whatever rule fires.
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

  it("ui-react → vue", () =>
    expectBanned(
      "packages/ui-react/src/evil.ts",
      'import { ref } from "vue";\nexport const x = ref;\n',
    ));

  it("app → app (cross-app relative traversal)", () =>
    expectBanned(
      "apps/react-booking/src/evil.ts",
      'import { queries } from "../../vue-booking/src/bootstrap/dependencies.js";\nexport const x = queries;\n',
    ));

  it("deep import through a package's src", () =>
    expectBanned(
      "packages/hotel-catalog/src/presentation/react/evil.ts",
      'import { buttonRecipe } from "@repo/ui-recipes/src/index.js";\nexport const x = buttonRecipe;\n',
    ));

  it("api-client → mock-api", () =>
    expectBanned(
      "packages/api-client/src/evil.ts",
      'import { server } from "@repo/mock-api/node";\nexport const x = server;\n',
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

describe("boundary green control", () => {
  it("application → same-context domain is allowed", async () => {
    const errors = await lint(
      "packages/hotel-catalog/src/application/ok.ts",
      'import { toHotelId } from "../domain/hotel.js";\nexport const x = toHotelId;\n',
    );
    expect(errors).toEqual([]);
  });
});
