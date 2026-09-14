import { legacyNextAliases } from "../scripts/legacy-next-aliases";
import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  async viteFinal(config) {
    return {
      ...config,
      resolve: {
        ...config.resolve,
        alias: { ...config.resolve?.alias, ...legacyNextAliases },
      },
    };
  },
  stories: ["../src/**/*.stories.@(ts|tsx)"],
  addons: ["@storybook/addon-docs"],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
};

export default config;
