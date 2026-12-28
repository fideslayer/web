import { createRoot } from "react-dom/client";
import { MantineProvider } from "@mantine/core";
import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../i18n";
import { LOCAL_STORAGE_KEYS } from "../../local-storage/localStorageKeys";
import { useThemeMode } from "../../theme-mode/theme";
import { ThemeToggle } from "./ThemeToggle";

function InteractiveThemeToggle() {
  const { theme, setTheme } = useThemeMode();
  return <ThemeToggle theme={theme} onThemeChange={setTheme} />;
}

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  window.localStorage.clear();
  delete document.documentElement.dataset.theme;
  root = undefined;
  container = undefined;
});

test("changes the selected theme through accessible controls", async () => {
  window.localStorage.setItem(LOCAL_STORAGE_KEYS.theme, "dark");
  container = document.createElement("div");
  document.body.append(container);

  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <InteractiveThemeToggle />
      </I18nProvider>
    </MantineProvider>,
  );

  const light = page.getByRole("button", { name: "Light" });
  await expect.element(light).toHaveAttribute("aria-pressed", "false");

  await light.click();

  await expect.element(light).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => document.documentElement.dataset.theme).toBe("light");
});

test("does not leak theme state to following browser tests", () => {
  expect(window.localStorage.getItem(LOCAL_STORAGE_KEYS.theme)).toBeNull();
  expect(document.documentElement.dataset.theme).toBeUndefined();
});
