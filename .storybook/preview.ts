import type { Preview } from "@storybook/react-vite";
import { createElement } from "react";
import { FidesThemeProvider } from "../src/ui/FidesThemeProvider";
import "@mantine/core/styles.css";
import "../src/theme.css";
import "../src/styles.css";

const preview: Preview = {
  decorators: [
    (Story) => createElement(FidesThemeProvider, { forcedColorScheme: "dark" }, createElement(Story)),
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
