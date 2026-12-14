// Builds the static live demo for GitHub Pages into .demo/:
//   .demo/index.html     landing page (demo/index.html)
//   .demo/404.html       deep-link fallback for both single-page apps
//   .demo/react/         react-booking, MSW in the build (VITE_DEMO=1)
//   .demo/vue/           vue-booking, the same
// DEMO_BASE is the site's path on its host: "/frontend-architecture/" on
// webbegg.github.io (the default); "/" when served at a domain root.
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..");
const out = join(root, ".demo");
const base = process.env["DEMO_BASE"] ?? "/frontend-architecture/";
if (!base.startsWith("/") || !base.endsWith("/")) {
  throw new Error(`DEMO_BASE must start and end with "/", got "${base}"`);
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

for (const [app, dir] of [
  ["react-booking", "react"],
  ["vue-booking", "vue"],
]) {
  execFileSync(
    "pnpm",
    [
      "--filter",
      app,
      "exec",
      "vite",
      "build",
      "--base",
      `${base}${dir}/`,
      "--outDir",
      join(out, dir),
      "--emptyOutDir",
    ],
    { cwd: root, stdio: "inherit", env: { ...process.env, VITE_DEMO: "1" } },
  );
}

for (const file of ["index.html", "404.html"]) {
  copyFileSync(join(root, "demo", file), join(out, file));
}
console.log(`demo built in .demo/ for base ${base}`);
