import recommendedIncremental from "eslint-config-agent/recommended-incremental";

export default [
  // vite.config.ts isn't part of tsconfig.json's "src"-only include, so the
  // typed linting project service can't resolve it (tsc -b skips it too).
  { ignores: ["vite.config.ts"] },
  ...recommendedIncremental,
];
