import { defineConfig, devices } from "@playwright/test";

// The static Pages demo (scripts/build-demo.mjs): production builds of both
// apps with MSW inside, served under the repository's Pages path by a server
// with Pages' semantics (scripts/serve-pages.mjs). Build first:
// `pnpm test:e2e:demo` does both.
const PORT = 48790;

export default defineConfig({
  testDir: "./tests-demo",
  reporter: [["list"]],
  expect: { timeout: 15_000 },
  use: {
    ...devices["Desktop Chrome"],
    ...(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {}),
    viewport: { width: 1280, height: 800 },
    baseURL: `http://localhost:${PORT}`,
  },
  webServer: {
    command: "node scripts/serve-pages.mjs",
    url: `http://localhost:${PORT}/frontend-architecture/`,
    reuseExistingServer: false,
    env: { DEMO_PORT: String(PORT) },
  },
});
