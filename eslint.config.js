import recommendedIncremental from "eslint-config-agent/recommended-incremental";

export default [
  // Tooling config files are checked by their owning CLIs, not the app tsconfig
  // that powers typed linting for source files.
  { ignores: ["vite.config.ts", ".storybook/**"] },
  ...recommendedIncremental,
];
