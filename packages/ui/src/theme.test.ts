import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

import { compile } from "@tailwindcss/node";
import { beforeAll, describe, expect, it } from "vitest";

// Compiles the real theme.css with the real Tailwind + daisyUI, for the
// classes a daisyUI button uses, and checks the token chain (#36): daisyUI's
// colors are var() references to the repo's --theme-* tokens, so the one
// [data-theme="dark"] swap drives both systems.
const themePath = resolve(import.meta.dirname, "theme.css");
let css = "";

beforeAll(async () => {
  const compiler = await compile(readFileSync(themePath, "utf8"), {
    base: dirname(themePath),
    from: themePath,
    onDependency: () => {},
  });
  css = compiler.build(["btn", "btn-primary", "bg-primary"]);
});

const declarations = (name: string) =>
  [...css.matchAll(new RegExp(`${name}:\\s*([^;]+);`, "g"))].map((m) =>
    m[1]?.trim(),
  );

describe("theme.css with daisyUI", () => {
  it("btn-primary paints with the repo's primary color", () => {
    expect(css).toMatch(
      /\.btn-primary\s*\{[^}]*--btn-color:\s*var\(--color-primary\)/,
    );
  });

  it("every --color-primary, Tailwind's and daisyUI's, is the repo token", () => {
    const values = declarations("--color-primary");
    expect(values.length).toBeGreaterThanOrEqual(2);
    expect(new Set(values)).toEqual(new Set(["var(--theme-primary)"]));
  });

  it("emits a single dark block, the repo's own (no bundled daisyUI dark theme)", () => {
    expect(css.match(/\[data-theme="?dark"?\]\s*\{/g)).toHaveLength(1);
  });

  it("the repo theme declares every structural variable daisyUI reads", () => {
    // Without these, `border: var(--border) solid` is invalid at computed time
    // and a btn falls back to a 3px currentColor border (seen in #37).
    const theme =
      css.match(/\[data-theme="?repo"?\][^{]*\{([^}]*)\}/)?.[1] ?? "";
    for (const name of [
      "--radius-selector",
      "--radius-field",
      "--radius-box",
      "--size-selector",
      "--size-field",
      "--border",
      "--depth",
      "--noise",
    ]) {
      expect(theme, name).toMatch(new RegExp(`${name}:`));
    }
  });

  it("leaks none of daisyUI's bundled palette", () => {
    // daisyUI's default primary sits at hue 277; the repo's is 255.
    expect(css).not.toMatch(/oklch\([^)]*\s277(\.\d+)?\s*\)/);
  });
});
