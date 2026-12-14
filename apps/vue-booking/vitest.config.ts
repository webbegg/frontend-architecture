import { defineConfig, mergeConfig } from "vitest/config";

import viteConfig from "./vite.config";

// Component tests: the app's own Vite config (framework plugin included), in
// jsdom, with Testing Library's DOM matchers.
export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: "jsdom",
      setupFiles: ["./vitest.setup.ts"],
      include: ["src/**/*.test.{ts,tsx}"],
    },
  }),
);
