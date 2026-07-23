import { resolve } from "node:path";
import boundaries from "eslint-plugin-boundaries";

const ROOT = resolve(import.meta.dirname, "../..");

/**
 * Element model. Order matters: with the default
 * `boundaries/elements-single-match: true`, each file keeps only the FIRST
 * matching descriptor — specific packages first, presentation splits before
 * the generic bounded-context layer capture.
 */
const elements = [
  { type: "app", pattern: "apps/*", capture: ["app"] },
  { type: "shared-kernel", pattern: "packages/shared-kernel" },
  { type: "contracts", pattern: "packages/contracts" },
  { type: "api-client", pattern: "packages/api-client" },
  { type: "mock-api", pattern: "packages/mock-api" },
  { type: "ui-theme", pattern: "packages/ui-theme" },
  { type: "ui-contracts", pattern: "packages/ui-contracts" },
  { type: "ui-recipes", pattern: "packages/ui-recipes" },
  { type: "ui-react", pattern: "packages/ui-react" },
  { type: "ui-vue", pattern: "packages/ui-vue" },
  // Bounded contexts (hotel-catalog today; future contexts reuse these
  // descriptors untouched). Presentation sub-folders get their own types so
  // the React/Vue split is a first-class element property.
  {
    type: "presentation-react",
    pattern: "packages/*/src/presentation/react",
    capture: ["context"],
  },
  {
    type: "presentation-vue",
    pattern: "packages/*/src/presentation/vue",
    capture: ["context"],
  },
  {
    type: "presentation-shared",
    pattern: "packages/*/src/presentation/shared",
    capture: ["context"],
  },
  // domain | application | infrastructure
  {
    type: "layer",
    pattern: "packages/*/src/*",
    capture: ["context", "layer"],
  },
];

// Cross-package imports must travel through the package's published surface.
// `dependency.source` matches the literal import specifier, so conditioning
// every cross-package allow on "@repo/**" bans ../../ traversal for free.
const viaPkg = (pattern) => ({ dependency: { source: pattern } });
const SAME_CONTEXT = "{{ from.element.captured.context }}";

export const boundariesConfig = [
  {
    // Globs resolve against each linting package's cwd, so stay universal
    // here; element classification is anchored to the repo root via
    // `boundaries/root-path` regardless of cwd. Tooling packages simply don't
    // append this config. Test files and test setups are sanctioned consumers
    // of test infrastructure (§9) — reviewed, not matrix-policed.
    files: ["**/*.{ts,tsx,vue}"],
    ignores: [
      "**/*.test.{ts,tsx}",
      "**/vitest.setup.ts",
      "**/vitest.config.ts",
      "**/vite.config.ts",
      "**/src/test/**",
    ],
    plugins: { boundaries },
    settings: {
      "boundaries/root-path": ROOT,
      "boundaries/elements": elements,
      "import/resolver": {
        typescript: { alwaysTryTypes: true }, // tsconfig paths + `exports` subpaths
      },
    },
    rules: {
      "boundaries/no-unknown-files": "error", // every linted file must classify
      "boundaries/no-unknown-dependencies": "error", // unresolvable imports (incl. exports-blocked deep imports)
      "boundaries/no-ignored-dependencies": "error",
      "boundaries/dependencies": [
        "error",
        {
          default: "disallow", // deny-by-default matrix
          checkAllOrigins: true, // police npm/core imports with the same policies
          message:
            "{{ from.element.types.[0] }} may not depend on {{ to.module.source }} — see packages/eslint-config/boundaries.js",
          policies: [
            // ─── universal: type-only imports of Node core ────────────────
            {
              allow: {
                to: { module: { origin: "core" } },
                dependency: { kind: "type" },
              },
            },

            // ─── intra-context layering ───────────────────────────────────
            // domain: shared-kernel and NOTHING else — no other layers, no
            // frameworks, no HTTP, no contracts (parallel unions, §5).
            {
              from: { element: { type: "layer", captured: { layer: "domain" } } },
              allow: {
                to: { element: { type: "shared-kernel" } },
                ...viaPkg("@repo/shared-kernel"),
              },
            },

            {
              from: {
                element: { type: "layer", captured: { layer: "application" } },
              },
              allow: {
                to: {
                  element: {
                    type: "layer",
                    captured: { layer: "domain", context: SAME_CONTEXT },
                  },
                },
              },
            },
            {
              from: {
                element: { type: "layer", captured: { layer: "application" } },
              },
              allow: {
                to: { element: { type: "shared-kernel" } },
                ...viaPkg("@repo/shared-kernel"),
              },
            },

            {
              from: {
                element: {
                  type: "layer",
                  captured: { layer: "infrastructure" },
                },
              },
              allow: {
                to: {
                  element: {
                    type: "layer",
                    captured: {
                      layer: "(application|domain)",
                      context: SAME_CONTEXT,
                    },
                  },
                },
              },
            },
            {
              from: {
                element: {
                  type: "layer",
                  captured: { layer: "infrastructure" },
                },
              },
              allow: {
                to: {
                  element: { type: "(api-client|contracts|shared-kernel)" },
                },
                ...viaPkg("@repo/**"),
              },
            },

            // ─── presentation ─────────────────────────────────────────────
            {
              from: { element: { type: "presentation-shared" } },
              allow: {
                to: {
                  element: {
                    type: "layer",
                    captured: {
                      layer: "(application|domain)",
                      context: SAME_CONTEXT,
                    },
                  },
                },
              },
            },
            {
              from: { element: { type: "presentation-shared" } },
              allow: {
                to: {
                  element: { type: "(contracts|api-client|ui-contracts)" },
                },
                ...viaPkg("@repo/**"),
              },
            },
            {
              from: { element: { type: "presentation-react" } },
              allow: {
                to: {
                  element: {
                    type: "(presentation-shared|layer)",
                    captured: { context: SAME_CONTEXT },
                  },
                },
              },
            },
            {
              from: { element: { type: "presentation-react" } },
              allow: {
                to: { element: { type: "(ui-react|ui-recipes|ui-contracts|contracts)" } },
                ...viaPkg("@repo/**"),
              },
            },
            {
              from: { element: { type: "presentation-react" } },
              allow: {
                to: {
                  module: {
                    origin: "external",
                    source: "(react|react-dom|@tanstack/react-*)",
                  },
                },
              },
            },
            {
              from: { element: { type: "presentation-vue" } },
              allow: {
                to: {
                  element: {
                    type: "(presentation-shared|layer)",
                    captured: { context: SAME_CONTEXT },
                  },
                },
              },
            },
            {
              from: { element: { type: "presentation-vue" } },
              allow: {
                to: { element: { type: "(ui-vue|ui-recipes|ui-contracts|contracts)" } },
                ...viaPkg("@repo/**"),
              },
            },
            {
              from: { element: { type: "presentation-vue" } },
              allow: {
                to: {
                  module: {
                    origin: "external",
                    source: "(vue|@tanstack/vue-*)",
                  },
                },
              },
            },

            // ─── the ui-* family ──────────────────────────────────────────
            // ui-contracts / ui-theme: no allows at all → framework-free by
            // construction. ui-recipes: tailwind tooling only.
            {
              from: { element: { type: "ui-recipes" } },
              allow: {
                to: {
                  module: {
                    origin: "external",
                    source: "(tailwind-variants|tailwind-merge)",
                  },
                },
              },
            },
            {
              from: { element: { type: "ui-react" } },
              allow: {
                to: { element: { type: "(ui-contracts|ui-recipes|ui-theme)" } },
                ...viaPkg("@repo/**"),
              },
            },
            {
              from: { element: { type: "ui-react" } },
              allow: {
                to: {
                  module: {
                    origin: "external",
                    source:
                      "(react|react-dom|lucide-react|tailwind-variants|tailwind-merge)",
                  },
                },
              },
            },
            {
              from: { element: { type: "ui-vue" } },
              allow: {
                to: { element: { type: "(ui-contracts|ui-recipes|ui-theme)" } },
                ...viaPkg("@repo/**"),
              },
            },
            {
              from: { element: { type: "ui-vue" } },
              allow: {
                to: {
                  module: {
                    origin: "external",
                    source:
                      "(vue|lucide-vue-next|tailwind-variants|tailwind-merge)",
                  },
                },
              },
            },
            // React↔Vue isolation already falls out of deny-by-default; these
            // add loud, specific messages. Later policies win, so keep last.
            {
              from: { element: { type: "(ui-react|presentation-react)" } },
              disallow: {
                to: {
                  module: { origin: "external", source: "(vue|vue-*|@vue/*)" },
                },
              },
              message:
                "React packages must not import Vue ({{ to.module.source }})",
            },
            {
              from: { element: { type: "(ui-vue|presentation-vue)" } },
              disallow: {
                to: {
                  module: {
                    origin: "external",
                    source: "(react|react-dom|@types/react*)",
                  },
                },
              },
              message:
                "Vue packages must not import React ({{ to.module.source }})",
            },

            // ─── leaf packages ────────────────────────────────────────────
            {
              from: { element: { type: "contracts" } },
              allow: { to: { module: { origin: "external", source: "zod" } } },
            },
            {
              from: { element: { type: "api-client" } },
              allow: {
                to: { element: { type: "(contracts|shared-kernel)" } },
                ...viaPkg("@repo/**"),
              },
            },
            {
              from: { element: { type: "api-client" } },
              allow: {
                to: { module: { origin: "external", source: "(ky|zod)" } },
              },
            },
            {
              from: { element: { type: "mock-api" } },
              allow: {
                to: { element: { type: "contracts" } },
                ...viaPkg("@repo/**"),
              },
            },
            {
              from: { element: { type: "mock-api" } },
              allow: {
                to: {
                  module: { origin: "external", source: "(msw|msw/*|zod)" },
                },
              },
            },
            // api-client must never know mock-api exists: no allow → denied.

            // ─── apps are composition roots ───────────────────────────────
            // No ky/zod/msw in the external allow-lists: apps stay thin (#7).
            // The dynamic import of @repo/mock-api/browser is the sanctioned
            // mock path (element allow, not external).
            {
              from: { element: { type: "app", captured: { app: "react-*" } } },
              allow: {
                to: {
                  element: {
                    type: "(layer|presentation-shared|presentation-react|ui-react|ui-recipes|ui-contracts|ui-theme|api-client|mock-api|contracts|shared-kernel)",
                  },
                },
                ...viaPkg("@repo/**"),
              },
            },
            {
              from: { element: { type: "app", captured: { app: "react-*" } } },
              allow: {
                to: {
                  module: {
                    origin: "external",
                    source: "(react|react-dom|@tanstack/react-*|vite|@vitejs/*)",
                  },
                },
              },
            },
            {
              from: { element: { type: "app", captured: { app: "vue-*" } } },
              allow: {
                to: {
                  element: {
                    type: "(layer|presentation-shared|presentation-vue|ui-vue|ui-recipes|ui-contracts|ui-theme|api-client|mock-api|contracts|shared-kernel)",
                  },
                },
                ...viaPkg("@repo/**"),
              },
            },
            {
              from: { element: { type: "app", captured: { app: "vue-*" } } },
              allow: {
                to: {
                  module: {
                    origin: "external",
                    source: "(vue|vue-router|@tanstack/vue-*|vite|@vitejs/*)",
                  },
                },
              },
            },
          ],
        },
      ],
    },
  },
];
