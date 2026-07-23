import { config } from "@repo/eslint-config/base";
import { boundariesConfig } from "@repo/eslint-config/boundaries";

export default [
  ...config,
  ...boundariesConfig,
  // .vue SFCs need vue-eslint-parser to lint; out of slice scope — the
  // boundary matrix is red-tested via the ESLint API in eslint-config.
  { ignores: ["**/*.vue"] },
];
