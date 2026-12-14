import { defineConfig, devices } from "@playwright/test";

// Per-app e2e (ADR 0009): the single suite that ran the *same* spec against both
// apps is retired. Each project now runs only its own app's flow — the React
// backoffice admin (list → drill-down → cancel) and the Vue customer booking
// flow (search → book → confirm). No cross-app parity is asserted here; the
// shared-code thesis is proven by both flows being green over the shared
// framework-free middle, not by the two apps rendering the same screen.
//
// Runs against the DEV servers, on one of two backends (ADR 0010):
// - default: MSW serves the API in-browser (VITE_USE_MOCK=1), so each flow walks
//   route → query → api-client → Zod → MSW → render;
// - E2E_BACKEND=hono: the same specs through the Vite proxy to the real Hono
//   server, which runs the real domain. Each app gets its own fresh server, so
//   the specs keep the fresh-seed start they have under MSW and one app's
//   writes never show up in the other's assertions.
// High ports: 5173/5174 may be taken by unrelated local dev servers.
const REACT_PORT = 45173;
const VUE_PORT = 45174;
const REACT_API_PORT = 48787;
const VUE_API_PORT = 48788;
const onHono = process.env["E2E_BACKEND"] === "hono";

const app = (filter: string, port: number, apiPort: number) => ({
  command: `pnpm --filter ${filter} exec vite --port ${port} --strictPort`,
  port,
  // A dev server you already run is on the MSW default only if you started it
  // so; on Hono, always start fresh ones wired to the per-app servers.
  reuseExistingServer: !onHono,
  env: (onHono ? { PORT: String(apiPort) } : { VITE_USE_MOCK: "1" }) as Record<
    string,
    string
  >,
});

const api = (port: number) => ({
  command: "pnpm --filter @repo/api exec tsx src/index.ts",
  url: `http://localhost:${port}/api/reservations`,
  reuseExistingServer: false,
  env: { PORT: String(port) },
});

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  reporter: [["list"]],
  // First hits transform ~2k modules per dev server; don't let cold-start
  // Vite compilation fail assertions.
  expect: { timeout: 15_000 },
  use: {
    ...devices["Desktop Chrome"],
    // Optional: PW_CHANNEL=chrome runs against an installed Chrome instead of
    // the Playwright-managed Chromium.
    ...(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {}),
    viewport: { width: 1280, height: 800 },
  },
  // testMatch pins each project to one app's spec: the react-admin project never
  // runs the vue flow and vice-versa — the deliberate opposite of the retired
  // shared suite.
  projects: [
    {
      name: "react-admin",
      testMatch: /react-admin\.spec\.ts$/,
      use: { baseURL: `http://localhost:${REACT_PORT}` },
    },
    {
      name: "vue-booking",
      testMatch: /vue-booking\.spec\.ts$/,
      use: { baseURL: `http://localhost:${VUE_PORT}` },
    },
  ],
  webServer: [
    ...(onHono ? [api(REACT_API_PORT), api(VUE_API_PORT)] : []),
    app("react-booking", REACT_PORT, REACT_API_PORT),
    app("vue-booking", VUE_PORT, VUE_API_PORT),
  ],
});
