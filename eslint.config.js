import recommendedIncremental from "eslint-config-agent/recommended-incremental";
import requireI18nForUiCopy from "./scripts/eslint/require-i18n-for-ui-copy.mjs";

export default [
  // Tooling config files are checked by their owning CLIs, not the app tsconfig
  // that powers typed linting for source files.
  { ignores: ["vite.config.ts", ".storybook/**"] },
  ...recommendedIncremental,
  {
    files: ["src/**/*.tsx"],
    plugins: {
      "fideslayer-i18n": { rules: { "require-ui-copy": requireI18nForUiCopy } },
    },
    rules: {
      "fideslayer-i18n/require-ui-copy": "error",
    },
  },
];
