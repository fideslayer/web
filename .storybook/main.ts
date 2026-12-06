import { legacyNextAliases } from "../scripts/legacy-next-aliases";
import type { StorybookConfig } from "@storybook/react-vite";
import react from "@vitejs/plugin-react";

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
  // The pre-push hook narrows the build to the stories its diff touches; a full run keeps every story.
  stories:
    process.env.SCREENSHOT_STORYBOOK_NARROW === "1" &&
    process.env.SCREENSHOT_STORY_IMPORT_PATHS
      ? process.env.SCREENSHOT_STORY_IMPORT_PATHS.split(",")
          .filter(Boolean)
          .map((path) => "../" + path.replace(/^\.\//, ""))
      : ["../src/**/*.stories.@(ts|tsx)"],
  addons: ["@storybook/addon-docs"],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
};

export default config;
