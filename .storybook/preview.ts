import type { Preview } from "@storybook/react-vite";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement } from "react";
import { FidesThemeProvider } from "../src/ui/FidesThemeProvider";
import { I18nProvider } from "../src/i18n";
import { isLocale, LOCALES, loadMessages } from "../src/i18n/locales";
import { LOCAL_STORAGE_KEYS } from "../src/localStorageKeys";
import "@mantine/core/styles.css";
import "../design-system/build/css/themes.css";
import "../src/theme.css";
import "../src/styles.css";

const storybookQueryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

const preview: Preview = {
  decorators: [
    (Story, context) => {
      const locale = isLocale(context.parameters.locale)
        ? context.parameters.locale
        : undefined;
      return createElement(
        I18nProvider,
        { initialLocale: locale },
        createElement(
          FidesThemeProvider,
          { forcedColorScheme: context.parameters.colorScheme ?? "dark" },
          createElement(
            QueryClientProvider,
            { client: storybookQueryClient },
            createElement(Story),
          ),
        ),
      );
    },
  ],
  // Preloads every locale so stories and play functions see rendered copy.
  loaders: [
    async () => {
      // Stories share one browser tab, so clear any locale a previous story
      // persisted; stories without a locale parameter must fall back to the
      // browser language instead of inheriting it.
      window.localStorage.removeItem(LOCAL_STORAGE_KEYS.language);
      await Promise.all(LOCALES.map((entry) => loadMessages(entry.code)));
      return {};
    },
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
