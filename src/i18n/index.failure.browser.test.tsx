import type { ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";

// Run with vitest.i18n-failure.config.ts: the shared browser setup preloads every
// locale, which would hide the failing chunk import this test needs.
let i18n: typeof import("./index");
let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;
let setLocaleRef: { current?: (locale: "es") => void } = {};

beforeEach(async () => {
  vi.resetModules();
  vi.doMock("./translation.locales", () => ({
    get TRANSLATIONS_LOCALES(): never {
      throw new Error("translation chunk failed to load");
    },
  }));
  i18n = await import("./index");
  vi.spyOn(console, "error").mockImplementation(() => {});
  setLocaleRef = {};
});

afterEach(() => {
  root?.unmount();
  container?.remove();
  container = undefined;
  root = undefined;
  vi.restoreAllMocks();
});

test("renders English children when a locale fails to load", async () => {
  render(
    <i18n.I18nProvider initialLocale="es">
      <CancelLabel />
    </i18n.I18nProvider>,
  );

  await expect.element(page.getByText("Cancel")).toBeVisible();
  expect(console.error).toHaveBeenCalled();
});

test("setLocale keeps the old locale when the chunk fails to load", async () => {
  render(
    <i18n.I18nProvider initialLocale="en">
      <CancelLabel />
    </i18n.I18nProvider>,
  );
  await expect.element(page.getByText("Cancel")).toBeVisible();

  setLocaleRef.current?.("es");

  await vi.waitFor(() => expect(console.error).toHaveBeenCalled());
  await expect.element(page.getByText("Cancel")).toBeVisible();
  expect(document.documentElement.lang).toBe("en");
});

function render(ui: ReactNode) {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(ui);
}

function CancelLabel() {
  const { t, setLocale } = i18n.useTranslation();
  setLocaleRef.current = setLocale;
  return <p>{t("app.settings.account.cancel")}</p>;
}
