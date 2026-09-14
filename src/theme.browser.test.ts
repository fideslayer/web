import { afterEach, expect, test } from "vitest";
import "../design-system/build/css/themes.css";
import "./theme.css";
import { initializeThemeMode } from "./theme";
import { LOCAL_STORAGE_KEYS } from "./localStorageKeys";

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

test("semantic aliases follow persisted light/dark theme changes", () => {
  const probe = document.createElement("div");
  probe.style.cssText =
    "background: var(--app-bg); color: var(--text); border: 1px solid var(--border)";
  document.body.append(probe);
  try {
    for (const theme of ["dark", "light", "dark"]) {
      localStorage.setItem(LOCAL_STORAGE_KEYS.theme, theme);
      initializeThemeMode();
      const root = getComputedStyle(document.documentElement);
      const computed = getComputedStyle(probe);
      expect(document.documentElement.dataset.theme).toBe(theme);
      expect(root.colorScheme).toBe(theme);
      const semanticProbe = document.createElement("div");
      semanticProbe.style.cssText =
        "background: var(--fl-color-bg-default); color: var(--fl-color-text-default); border: 1px solid var(--fl-color-border-default)";
      document.body.append(semanticProbe);
      try {
        const semanticComputed = getComputedStyle(semanticProbe);
        expect(computed.backgroundColor).toBe(semanticComputed.backgroundColor);
        expect(computed.color).toBe(semanticComputed.color);
        expect(computed.borderTopColor).toBe(semanticComputed.borderTopColor);
      } finally {
        semanticProbe.remove();
      }
      const aliases = {
        "--app-bg": "--fl-color-bg-default",
        "--panel": "--fl-color-bg-subtle",
        "--panel-raised": "--fl-color-bg-inset",
        "--text": "--fl-color-text-default",
        "--muted": "--fl-color-text-muted",
        "--muted-dim": "--fl-color-text-muted",
        "--border": "--fl-color-border-default",
        "--control-bg": "--fl-color-bg-inset",
        "--hover-bg": "--fl-color-bg-subtle",
        "--active-bg": "--fl-color-bg-inset",
        "--status-neutral-text": "--fl-color-status-neutral-text",
        "--primary": "--fl-color-action-primary-default",
        "--primary-hover": "--fl-color-action-primary-hover",
        "--on-primary": "--fl-color-text-on-primary",
        "--link": "--fl-color-link-default",
        "--running-bg": "--fl-color-status-running-bg",
        "--initializing-bg": "--fl-color-status-initializing-bg",
        "--initializing-text": "--fl-color-status-initializing-text",
        "--success-bg": "--fl-color-status-success-bg",
        "--success-text": "--fl-color-status-success-text",
        "--success-border": "--fl-color-status-success-border",
        "--warning-bg": "--fl-color-status-warning-bg",
        "--warning-text": "--fl-color-status-warning-text",
        "--warning-border": "--fl-color-status-warning-border",
        "--danger-bg": "--fl-color-status-danger-bg",
        "--danger-panel": "--fl-color-status-danger-panel",
        "--danger-text": "--fl-color-status-danger-text",
        "--danger-soft-text": "--fl-color-status-danger-text-soft",
        "--danger-border": "--fl-color-status-danger-border",
        "--danger-border-strong": "--fl-color-status-danger-border-strong",
      };
      for (const [alias, semantic] of Object.entries(aliases)) {
        const value = root.getPropertyValue(semantic).trim();
        expect(value, semantic).not.toBe("");
        expect(root.getPropertyValue(alias).trim(), alias).toBe(value);
      }
    }
  } finally {
    probe.remove();
  }
});
