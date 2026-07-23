import { afterAll, afterEach, beforeAll } from "vitest";

// Test setups are a sanctioned consumer of mock-api (§9) — the package's own
// runtime code never imports it.
import { server } from "@repo/mock-api/node";

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
