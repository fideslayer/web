import type { Preview } from "@storybook/react-vite";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement } from "react";
import { FidesThemeProvider } from "../src/ui/FidesThemeProvider";
import { I18nProvider } from "../src/i18n";
import "../src/i18n/registration/register-all-translations";
import "@mantine/core/styles.css";
import "../design-system/build/css/themes.css";
import "../src/theme.css";
import "../src/styles.css";

const storybookQueryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

const preview: Preview = {
  decorators: [
    (Story, context) =>
      createElement(
        I18nProvider,
        null,
        createElement(
          FidesThemeProvider,
          { forcedColorScheme: context.parameters.colorScheme ?? "dark" },
          createElement(
            QueryClientProvider,
            { client: storybookQueryClient },
            createElement(Story),
          ),
        ),
      ),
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
