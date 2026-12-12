import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { createRoot } from "react-dom/client";
import { I18nProvider, useTranslation } from "./index";
import { replaceLocaleLoaderForTests, type Locale } from "./locales";
import en from "./locales/en.json";
import es from "./locales/es.json";
import he from "./locales/he.json";
import { LOCAL_STORAGE_KEYS } from "../localStorageKeys";

const KEY = "agent.approval.cancel";

let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;
let api: ReturnType<typeof useTranslation> | undefined;
let restoreLoaders: Array<() => void> = [];

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  root?.unmount();
  container?.remove();
  container = undefined;
  root = undefined;
  api = undefined;
  restoreLoaders.forEach((restore) => restore());
  restoreLoaders = [];
  localStorage.removeItem(LOCAL_STORAGE_KEYS.language);
  vi.restoreAllMocks();
});

function Probe() {
  api = useTranslation();
  return <p data-testid="copy">{api.t(KEY)}</p>;
}

function render(initialLocale: Locale) {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <I18nProvider initialLocale={initialLocale}>
      <Probe />
    </I18nProvider>,
  );
}

function copy() {
  return container?.querySelector('[data-testid="copy"]')?.textContent;
}

function failChunk(locale: Locale) {
  restoreLoaders.push(
    replaceLocaleLoaderForTests(locale, () =>
      Promise.reject(new Error("chunk 404")),
    ),
  );
}

test("initial load renders the stored locale once its chunk arrives", async () => {
  render("es");

  await vi.waitFor(() => expect(copy()).toBe(es[KEY]));
  expect(api?.locale).toBe("es");
  expect(document.documentElement.lang).toBe("es");
});

test("a failed chunk falls back to English and does not save English", async () => {
  localStorage.setItem(LOCAL_STORAGE_KEYS.language, "he");
  failChunk("es");
  render("es");

  await vi.waitFor(() => expect(copy()).toBe(en[KEY]));
  expect(api?.locale).toBe("en");
  expect(localStorage.getItem(LOCAL_STORAGE_KEYS.language)).toBe("he");
  expect(console.error).toHaveBeenCalledWith(
    "Failed to load locale translations.",
    expect.objectContaining({ locale: "es", error: expect.any(Error) }),
  );
});

test("the last requested locale wins when an earlier chunk arrives late", async () => {
  let releaseSpanish: () => void = () => {};
  restoreLoaders.push(
    replaceLocaleLoaderForTests(
      "es",
      () =>
        new Promise((resolve) => {
          releaseSpanish = () => resolve(es);
        }),
    ),
  );
  render("en");
  await vi.waitFor(() => expect(copy()).toBe(en[KEY]));

  api?.setLocale("es");
  api?.setLocale("he");
  await vi.waitFor(() => expect(api?.locale).toBe("he"));

  releaseSpanish();
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(api?.locale).toBe("he");
  expect(copy()).toBe(he[KEY]);
});

test("a failed setLocale keeps the current language and reports the error", async () => {
  failChunk("hi");
  render("en");
  await vi.waitFor(() => expect(copy()).toBe(en[KEY]));

  api?.setLocale("hi");
  await vi.waitFor(() =>
    expect(console.error).toHaveBeenCalledWith(
      "Failed to load locale translations.",
      expect.objectContaining({ locale: "hi" }),
    ),
  );
  expect(api?.locale).toBe("en");
  expect(copy()).toBe(en[KEY]);
});
