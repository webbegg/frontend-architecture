import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// /api goes to the Hono server (apps/api) through the dev proxy: the app keeps
// its relative baseUrl and stays same-origin, so no CORS (#28). PORT is the
// server's own variable; turbo passes it to every dev task, so one override
// moves both ends. With VITE_USE_MOCK=1 the MSW worker answers /api in the
// browser before this proxy is reached.
const apiPort = process.env["PORT"] ?? "8787";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    strictPort: true,
    proxy: { "/api": `http://localhost:${apiPort}` },
  },
});
