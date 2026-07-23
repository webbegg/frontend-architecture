import { defineConfig, devices } from "@playwright/test";

// Smoke runs against the DEV servers (§15 row 2): MSW serves the API, so the
// full skeleton walks — route → query → api-client → Zod → MSW → render.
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
    viewport: { width: 1280, height: 800 }, // §14 screenshot spec
  },
  projects: [
    {
      name: "react-booking",
      use: { baseURL: `http://localhost:${REACT_PORT}` },
    },
    {
      name: "vue-booking",
      use: { baseURL: `http://localhost:${VUE_PORT}` },
    },
  ],
  webServer: [
    {
      command: `corepack pnpm --filter react-booking exec vite --port ${REACT_PORT} --strictPort`,
      port: REACT_PORT,
      reuseExistingServer: true,
    },
    {
      command: `corepack pnpm --filter vue-booking exec vite --port ${VUE_PORT} --strictPort`,
      port: VUE_PORT,
      reuseExistingServer: true,
    },
  ],
});
