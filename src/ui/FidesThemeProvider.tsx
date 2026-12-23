import {
  MantineProvider,
  createTheme,
  type CSSVariablesResolver,
} from "@mantine/core";
import { useEffect, type ReactNode } from "react";
import { useThemeMode, type ThemeMode } from "../theme-mode/theme";

const fidesBlue = [
  "#eef3ff",
  "#dce6ff",
  "#b9caff",
  "#91aaff",
  "#6f8eff",
  "#5277f2",
  "#3563e9",
  "#2b51c7",
  "#2444a7",
  "#1c367f",
] as const;

const fidesTheme = createTheme({
  primaryColor: "fidesBlue",
  colors: { fidesBlue },
  defaultRadius: 0,
  // Mantine CSS fixes these radii itself (a pill, or --mantine-radius-sm), so defaultRadius does not reach them.
  components: {
    Badge: { defaultProps: { radius: 0 } },
    Pill: { defaultProps: { radius: 0 } },
    Switch: { defaultProps: { radius: 0 } },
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

// Mantine default light dimmed color (#868e96) is 3.12:1 on the page background; the muted token passes AA.
const cssVariablesResolver: CSSVariablesResolver = () => ({
  variables: {},
  light: { "--mantine-color-dimmed": "var(--fl-color-text-muted)" },
  dark: {},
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
      cssVariablesResolver={cssVariablesResolver}
      forceColorScheme={forcedColorScheme ?? theme}
    >
      {children}
    </MantineProvider>
  );
}
