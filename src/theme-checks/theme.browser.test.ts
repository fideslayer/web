import { LEGACY_TOKEN_REPLACEMENTS } from "./theme.test-tokens";
import { afterEach, expect, test } from "vitest";
import "../../design-system/build/css/themes.css";
import "../theme.css";
import { initializeThemeMode } from "../theme-mode/theme";
import { LOCAL_STORAGE_KEYS } from "../local-storage/localStorageKeys";

const originalTheme = document.documentElement.dataset.theme;
const originalPreference = localStorage.getItem(LOCAL_STORAGE_KEYS.theme);

afterEach(() => {
  if (originalTheme === undefined) {
    delete document.documentElement.dataset.theme;
  } else {
    document.documentElement.dataset.theme = originalTheme;
  }
  if (originalPreference === null) {
    localStorage.removeItem(LOCAL_STORAGE_KEYS.theme);
  } else {
    localStorage.setItem(LOCAL_STORAGE_KEYS.theme, originalPreference);
  }
});

test("direct generated semantic tokens follow persisted light/dark theme changes", () => {
  const probe = document.createElement("div");
  document.body.append(probe);
  const backgrounds: string[] = [];
  try {
    for (const theme of ["dark", "light", "dark"]) {
      localStorage.setItem(LOCAL_STORAGE_KEYS.theme, theme);
      initializeThemeMode();
      const root = getComputedStyle(document.documentElement);
      expect(document.documentElement.dataset.theme).toBe(theme);
      expect(root.colorScheme).toBe(theme);
      for (const [legacy, semantic] of LEGACY_TOKEN_REPLACEMENTS) {
        expect(root.getPropertyValue(legacy).trim(), legacy).toBe("");
        const value = root.getPropertyValue(semantic).trim();
        expect(value, semantic).not.toBe("");
        probe.style.color = `var(${semantic})`;
        const actual = getComputedStyle(probe).color;
        probe.style.color = value;
        expect(actual, semantic).toBe(getComputedStyle(probe).color);
      }
      probe.style.backgroundColor = "var(--fl-color-bg-default)";
      backgrounds.push(getComputedStyle(probe).backgroundColor);
    }
    expect(backgrounds[0]).not.toBe(backgrounds[1]);
    expect(backgrounds[2]).toBe(backgrounds[0]);
  } finally {
    probe.remove();
  }
});
