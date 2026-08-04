import type { Preview } from "@storybook/react-vite";
import { createElement } from "react";
import { FidesThemeProvider } from "../src/ui/FidesThemeProvider";
import { I18nProvider } from "../src/i18n";
import "@mantine/core/styles.css";
import "../src/theme.css";
import "../src/styles.css";

const preview: Preview = {
  decorators: [
    (Story) => createElement(I18nProvider, null, createElement(FidesThemeProvider, { forcedColorScheme: "dark" }, createElement(Story))),
  ],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    layout: "padded",
  },
};

export default preview;
