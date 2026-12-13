import { defineConfig, devices } from "@playwright/test";

// Per-app e2e (ADR 0009): the single suite that ran the *same* spec against both
// apps is retired. Each project now runs only its own app's flow — the React
// backoffice admin (list → drill-down → cancel) and the Vue customer booking
// flow (search → book → confirm). No cross-app parity is asserted here; the
// shared-code thesis is proven by both flows being green over the shared
// framework-free middle, not by the two apps rendering the same screen.
//
// Runs against the DEV servers: MSW serves the API in-browser, so each flow
// walks the full stack — route → query → api-client → Zod → MSW → render.
// High ports: 5173/5174 may be taken by unrelated local dev servers.
const REACT_PORT = 45173;
const VUE_PORT = 45174;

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
    {
      command: `pnpm --filter react-booking exec vite --port ${REACT_PORT} --strictPort`,
      port: REACT_PORT,
      reuseExistingServer: true,
    },
    {
      command: `pnpm --filter vue-booking exec vite --port ${VUE_PORT} --strictPort`,
      port: VUE_PORT,
      reuseExistingServer: true,
    },
  ],
});
