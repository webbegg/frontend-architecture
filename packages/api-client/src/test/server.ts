import { setupServer } from "msw/node";

// Handler-less by default: each test installs exactly the wire behavior it
// needs via server.use(...). api-client never imports @repo/mock-api.
export const server = setupServer();
