import { legacyNextAliases } from "../scripts/legacy-next-aliases";
import type { StorybookConfig } from "@storybook/react-vite";
import react from "@vitejs/plugin-react";

// The screenshot capture sets STORYBOOK_STORY_FILES to the story files its diff touches.
// Unset, every story is built, so knip and other tools keep the full story list.
const storyGlobs = process.env.STORYBOOK_STORY_FILES
  ? process.env.STORYBOOK_STORY_FILES.split(",")
      .filter(Boolean)
      .map((path) => "../" + path.replace(/^\.\//, ""))
  : ["../src/**/*.stories.@(ts|tsx)"];

const config: StorybookConfig = {
  async viteFinal(config) {
    return {
      ...config,
      // staticDirs already copies public/; Vite's own publicDir copy races it (EEXIST on mkdir).
      publicDir: false,
      plugins: [...(config.plugins ?? []), react()],
      resolve: {
        ...config.resolve,
        alias: { ...config.resolve?.alias, ...legacyNextAliases },
      },
    };
  },
  staticDirs: ["../public"],
  stories: storyGlobs,
  addons: ["@storybook/addon-docs"],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
};

export default config;
