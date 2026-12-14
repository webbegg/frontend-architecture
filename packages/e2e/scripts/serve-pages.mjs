// A static server with GitHub Pages' semantics, for testing the demo build
// locally and in CI: the site lives under BASE (default
// "/frontend-architecture/"), "dir/" serves "dir/index.html", and a path with
// no file gets the site's 404.html with status 404. No SPA fallback: that is
// what demo/404.html has to provide.
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";

const dir =
  process.env["DEMO_DIR"] ?? join(import.meta.dirname, "../../../.demo");
const base = process.env["DEMO_BASE"] ?? "/frontend-architecture/";
const port = Number(process.env["DEMO_PORT"] ?? 48790);

const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".json": "application/json",
};

function send(res, status, file) {
  res.writeHead(status, {
    "content-type": types[extname(file)] ?? "application/octet-stream",
  });
  createReadStream(file).pipe(res);
}

createServer((req, res) => {
  const { pathname } = new URL(req.url ?? "/", "http://localhost");
  const notFound = join(dir, "404.html");
  if (!pathname.startsWith(base)) return send(res, 404, notFound);

  const rel = normalize(decodeURIComponent(pathname.slice(base.length)));
  if (rel.startsWith("..")) return send(res, 404, notFound);
  let file = join(dir, rel);
  if (existsSync(file) && statSync(file).isDirectory()) {
    file = join(file, "index.html");
  }
  if (existsSync(file) && statSync(file).isFile()) return send(res, 200, file);
  return send(res, 404, notFound);
}).listen(port, () => {
  console.log(`serving ${dir} at http://localhost:${port}${base}`);
});
