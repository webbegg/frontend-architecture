/// <reference types="vite/client" />

// "1" serves the API from the MSW worker in dev; unset talks to the Hono
// server through the Vite proxy (#28).
interface ImportMetaEnv {
  readonly VITE_USE_MOCK?: string;
}
