/// <reference types="vite/client" />

// VITE_USE_MOCK="1" serves the API from the MSW worker in dev; unset talks to
// the Hono server through the Vite proxy (#28). VITE_DEMO="1" (set only by
// scripts/build-demo.mjs) ships the worker in a production build for the
// static Pages demo.
interface ImportMetaEnv {
  readonly VITE_USE_MOCK?: string;
  readonly VITE_DEMO?: string;
}
