import { literal } from "../type-assertions";
import { MantineProvider, createTheme } from "@mantine/core";
import { useEffect, type ReactNode } from "react";
import { useThemeMode, type ThemeMode } from "../theme";

const fidesBlue = literal([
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
]);

const fidesTheme = createTheme({
  primaryColor: "fidesBlue",
  colors: { fidesBlue },
  defaultRadius: "md",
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
      forceColorScheme={forcedColorScheme ?? theme}
    >
      {children}
    </MantineProvider>
  );
}
