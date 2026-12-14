import { resolve } from "node:path";
import boundaries from "eslint-plugin-boundaries";

const ROOT = resolve(import.meta.dirname, "../..");

// Element model. Order matters: with the default
// `boundaries/elements-single-match: true`, each file keeps only the FIRST
// matching descriptor. The app-scoped folders (ui / screens / bootstrap) are
// first-class elements and MUST precede the generic `apps/*` catch-all; the
// `packages/*/src/presentation` descriptor precedes the generic
// bounded-context layer capture.
const elements = [
  // The server driver (ADR 0010): one flat element, FIRST, so no folder inside
  // apps/api can classify as a frontend app-ui / app-screens / app-bootstrap.
  { type: "app-api", pattern: "apps/api" },

  // app-scoped folders BEFORE the generic app catch-all (single-match, first
  // wins). Framework code lives in the apps now, so deny-by-default follows it
  // in as three linted elements.
  { type: "app-ui", pattern: "apps/*/src/ui", capture: ["app"] },
  { type: "app-screens", pattern: "apps/*/src/screens", capture: ["app"] },
  { type: "app-bootstrap", pattern: "apps/*/src/bootstrap", capture: ["app"] },
  // catch-all LAST (e.g. src/main.tsx, src/index.css)
  { type: "app", pattern: "apps/*", capture: ["app"] },

  // packages
  { type: "shared-kernel", pattern: "packages/shared-kernel" },
  { type: "contracts", pattern: "packages/contracts" },
  { type: "api-client", pattern: "packages/api-client" },
  { type: "mock-api", pattern: "packages/mock-api" },
  { type: "fixtures", pattern: "packages/fixtures" }, // shared seed data (ADR 0011)
  { type: "ui", pattern: "packages/ui" }, // merged, flat, framework-free

  // Bounded contexts (hotel-catalog today; future contexts reuse these
  // descriptors untouched). Presentation is promoted and framework-free — the
  // React/Vue splits now live in the apps, so there is a single presentation
  // element.
  {
    type: "presentation",
    pattern: "packages/*/src/presentation",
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
const SAME_APP = "{{ from.element.captured.app }}";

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
              from: {
                element: { type: "layer", captured: { layer: "domain" } },
              },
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

            // ─── presentation (promoted, framework-free) ──────────────────
            // Same-context application|domain via relative import; the wire +
            // http + token surfaces via @repo/**. No framework allow → the
            // context stays framework-free by construction.
            {
              from: { element: { type: "presentation" } },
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
              from: { element: { type: "presentation" } },
              allow: {
                to: { element: { type: "(contracts|api-client|ui)" } },
                ...viaPkg("@repo/**"),
              },
            },

            // ─── apps: framework code, deny-by-default carried in ─────────
            // app-ui — the dumb kit. Blind to screens, hotel-catalog,
            // contracts, api-client; this is the invariant that keeps merging
            // components into @repo/ui worthwhile.
            {
              from: { element: { type: "app-ui" } },
              allow: {
                to: { element: { type: "ui" } },
                ...viaPkg("@repo/**"),
              },
            },
            {
              from: {
                element: { type: "app-ui", captured: { app: "react-*" } },
              },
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
              from: { element: { type: "app-ui", captured: { app: "vue-*" } } },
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

            // app-screens — the framework slice. Reaches its own app-ui plus
            // hotel-catalog presentation + domain + contracts. DENY (by
            // omission) application, infrastructure, api-client, mock-api, ui —
            // tokens arrive via app-ui or presentation, never directly.
            {
              from: { element: { type: "app-screens" } },
              allow: {
                to: {
                  element: { type: "app-ui", captured: { app: SAME_APP } },
                },
              },
            },
            {
              from: { element: { type: "app-screens" } },
              allow: {
                to: { element: { type: "presentation" } },
                ...viaPkg("@repo/**"),
              },
            },
            {
              from: { element: { type: "app-screens" } },
              allow: {
                to: {
                  element: { type: "layer", captured: { layer: "domain" } },
                },
                ...viaPkg("@repo/**"),
              },
            },
            {
              from: { element: { type: "app-screens" } },
              allow: {
                to: { element: { type: "contracts" } },
                ...viaPkg("@repo/**"),
              },
            },
            {
              from: {
                element: { type: "app-screens", captured: { app: "react-*" } },
              },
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
              from: {
                element: { type: "app-screens", captured: { app: "vue-*" } },
              },
              allow: {
                to: {
                  module: {
                    origin: "external",
                    source: "(vue|@tanstack/vue-*)",
                  },
                },
              },
            },

            // app-bootstrap — the composition root. Wires app-ui + app-screens
            // to every hotel-catalog layer and the shared packages, plus the
            // sanctioned dynamic @repo/mock-api/browser (an element allow).
            {
              from: { element: { type: "app-bootstrap" } },
              allow: {
                to: {
                  element: {
                    type: "(app-ui|app-screens)",
                    captured: { app: SAME_APP },
                  },
                },
              },
            },
            {
              from: { element: { type: "app-bootstrap" } },
              allow: {
                to: {
                  element: {
                    type: "(layer|presentation|api-client|mock-api|contracts|shared-kernel|ui)",
                  },
                },
                ...viaPkg("@repo/**"),
              },
            },
            {
              from: {
                element: {
                  type: "app-bootstrap",
                  captured: { app: "react-*" },
                },
              },
              allow: {
                to: {
                  module: {
                    origin: "external",
                    source:
                      "(react|react-dom|@tanstack/react-*|vite|@vitejs/*)",
                  },
                },
              },
            },
            {
              from: {
                element: { type: "app-bootstrap", captured: { app: "vue-*" } },
              },
              allow: {
                to: {
                  module: {
                    origin: "external",
                    source: "(vue|vue-router|@tanstack/vue-*|vite|@vitejs/*)",
                  },
                },
              },
            },

            // app-api — the Hono server driver (ADR 0010). It reaches the
            // framework-free middle (domain, application, infrastructure to
            // construct the adapters), the wire contracts and the shared seed,
            // plus hono itself. DENY (by omission) api-client (the server is
            // the origin, not a client), mock-api, ui, presentation, and zod:
            // validation goes through the contract schemas.
            {
              from: { element: { type: "app-api" } },
              allow: {
                to: {
                  element: { type: "(layer|contracts|fixtures|shared-kernel)" },
                },
                ...viaPkg("@repo/**"),
              },
            },
            {
              from: { element: { type: "app-api" } },
              allow: {
                to: {
                  module: {
                    origin: "external",
                    source: "(hono|hono/*|@hono/node-server)",
                  },
                },
              },
            },
            {
              from: { element: { type: "app-api" } },
              allow: { to: { element: { type: "app-api" } } },
            },

            // app — catch-all (e.g. src/main.tsx). Keep thin: it composes the
            // app-bootstrap entry and mounts with its own framework lib only.
            {
              from: { element: { type: "app" } },
              allow: {
                to: {
                  element: {
                    type: "app-bootstrap",
                    captured: { app: SAME_APP },
                  },
                },
              },
            },
            {
              from: { element: { type: "app", captured: { app: "react-*" } } },
              allow: {
                to: {
                  module: { origin: "external", source: "(react|react-dom)" },
                },
              },
            },
            {
              from: { element: { type: "app", captured: { app: "vue-*" } } },
              allow: {
                to: { module: { origin: "external", source: "vue" } },
              },
            },

            // ─── @repo/ui (merged, flat, framework-free) ──────────────────
            // Tailwind tooling only; no react/vue allow → framework-free by
            // construction. Internal tokens/recipes/theme purity is convention.
            {
              from: { element: { type: "ui" } },
              allow: {
                to: {
                  module: {
                    origin: "external",
                    source: "(tailwind-variants|tailwind-merge)",
                  },
                },
              },
            },

            // React↔Vue isolation already falls out of deny-by-default; these
            // add loud, specific messages, re-keyed to app scope now that the
            // framework code lives in the apps. Later policies win, so keep
            // last.
            {
              from: {
                element: {
                  type: "(app-ui|app-screens)",
                  captured: { app: "react-*" },
                },
              },
              disallow: {
                to: {
                  module: { origin: "external", source: "(vue|vue-*|@vue/*)" },
                },
              },
              message:
                "React apps must not import Vue ({{ to.module.source }})",
            },
            {
              from: {
                element: {
                  type: "(app-ui|app-screens)",
                  captured: { app: "vue-*" },
                },
              },
              disallow: {
                to: {
                  module: {
                    origin: "external",
                    source: "(react|react-dom|@types/react*)",
                  },
                },
              },
              message:
                "Vue apps must not import React ({{ to.module.source }})",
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
                to: { element: { type: "(contracts|fixtures)" } },
                ...viaPkg("@repo/**"),
              },
            },
            // fixtures — DTO-shaped seed data, parsed by the wire schemas at
            // load. Reached by mock-api and the real server's composition
            // root so both seed from one module (ADR 0011).
            {
              from: { element: { type: "fixtures" } },
              allow: {
                to: { element: { type: "contracts" } },
                ...viaPkg("@repo/**"),
              },
            },
            {
              from: { element: { type: "fixtures" } },
              allow: { to: { module: { origin: "external", source: "zod" } } },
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
          ],
        },
      ],
    },
  },
];
