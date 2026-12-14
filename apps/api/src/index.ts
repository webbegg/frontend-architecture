import { serve } from "@hono/node-server";

import { createApp } from "./app.js";
import { createDependencies } from "./dependencies.js";

// 8787 stays clear of the two Vite ports (5173, 5174).
const port = Number(process.env["PORT"] ?? 8787);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error(`PORT must be a port number, got "${process.env["PORT"]}"`);
}

const server = serve(
  { fetch: createApp(createDependencies()).fetch, port },
  (info) => {
    console.log(`api listening on http://localhost:${info.port}/api`);
  },
);

function shutdown() {
  server.close(() => process.exit(0));
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
