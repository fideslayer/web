import { MantineProvider, createTheme } from "@mantine/core";
import { useEffect, type ReactNode } from "react";
import { useThemeMode, type ThemeMode } from "../theme-mode/theme";
import {
  fidesControlDefaults,
  fidesCssVariables,
  fidesVariantColors,
} from "./fides-swiss-theme";

const fidesTheme = createTheme({
  variantColorResolver: fidesVariantColors,
  defaultRadius: 0,
  // Mantine CSS fixes these radii itself (a pill, or --mantine-radius-sm), so defaultRadius does not reach them.
  components: {
    Badge: { defaultProps: { radius: 0 } },
    Pill: { defaultProps: { radius: 0 } },
    ...fidesControlDefaults,
    Code: { styles: { root: { borderRadius: 0 } } },
    ScrollArea: { styles: { thumb: { borderRadius: 0 } } },
  },
  fontFamily:
    'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  headings: {
    fontFamily:
      'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  },
});

export function FidesThemeProvider({
  children,
  forcedColorScheme,
}: {
  children?: ReactNode;
  forcedColorScheme?: ThemeMode;
}) {
  const { theme } = useThemeMode();

  useEffect(() => {
    if (forcedColorScheme) {
      document.documentElement.dataset.theme = forcedColorScheme;
    }
  }, [forcedColorScheme]);

  return (
    <MantineProvider
      theme={fidesTheme}
      cssVariablesResolver={fidesCssVariables}
      forceColorScheme={forcedColorScheme ?? theme}
    >
      {children}
    </MantineProvider>
  );
}
