import { legacyNextAliases } from "../scripts/legacy-next-aliases";
import type { StorybookConfig } from "@storybook/react-vite";
import react from "@vitejs/plugin-react";

// The pre-push hook narrows the build to the stories its diff touches; a full run keeps every story.
const storyGlobs =
  process.env.SCREENSHOT_STORYBOOK_NARROW === "1" &&
  process.env.SCREENSHOT_STORY_IMPORT_PATHS
    ? process.env.SCREENSHOT_STORY_IMPORT_PATHS.split(",")
        .filter(Boolean)
        .map((path) => "../" + path.replace(/^\.\//, ""))
    : ["../src/**/*.stories.@(ts|tsx)"];

const config: StorybookConfig = {
  async viteFinal(config) {
    return {
      ...config,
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
