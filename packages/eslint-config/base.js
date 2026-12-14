import js from "@eslint/js";
import eslintConfigPrettier from "eslint-config-prettier";
import turboPlugin from "eslint-plugin-turbo";
import tseslint from "typescript-eslint";

/**
 * A shared ESLint configuration for the repository.
 *
 * @type {import("eslint").Linter.Config[]}
 * */
export const config = [
  js.configs.recommended,
  eslintConfigPrettier,
  ...tseslint.configs.recommended,
  {
    plugins: {
      turbo: turboPlugin,
    },
    rules: {
      // Vite's built-in import.meta.env keys are fixed by the build mode and
      // base, not by the environment, so they need no turbo.json entry.
      "turbo/no-undeclared-env-vars": [
        "warn",
        { allowList: ["^BASE_URL$", "^MODE$", "^DEV$", "^PROD$", "^SSR$"] },
      ],
    },
  },
  {
    ignores: ["dist/**"],
  },
];
