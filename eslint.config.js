import recommendedIncremental from "eslint-config-agent/recommended-incremental";
import i18next from "eslint-plugin-i18next";

export default [
  // Tooling config files are checked by their owning CLIs, not the app tsconfig
  // that powers typed linting for source files.
  { ignores: [".storybook/**", "src/**/*.stories.tsx"] },
  ...recommendedIncremental,
  {
    files: ["src/**/*.tsx"],
    plugins: { i18next: i18next.rules ? i18next : i18next.default },
    rules: {
      "i18next/no-literal-string": [
        "error",
        {
          framework: "react",
          mode: "jsx-only",
          "jsx-attributes": {
            include: [
              "aria-label",
              "placeholder",
              "title",
              "alt",
              "label",
              "description",
              "help",
              "tooltip",
              "error",
              "message",
            ],
          },
        },
      ],
    },
  },
];
