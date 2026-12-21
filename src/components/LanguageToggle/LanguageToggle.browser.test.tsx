import { useState } from "react";
import { createRoot } from "react-dom/client";
import { MantineProvider } from "@mantine/core";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider, type Locale } from "../../i18n";
import { LanguageToggle } from "./LanguageToggle";

const UI_LOCALES: Locale[] = ["en", "es", "he", "hi"];
const OPTIONS = [
  { code: "en", name: "English", dir: "ltr" },
  { code: "es", name: "Español", dir: "ltr" },
  { code: "he", name: "עברית", dir: "rtl" },
  { code: "hi", name: "हिन्दी", dir: "ltr" },
];

function InteractiveLanguageToggle({
  onLocaleChange,
}: {
  onLocaleChange: (locale: Locale) => void;
}) {
  const [locale, setLocale] = useState<Locale>("en");
  return (
    <LanguageToggle
      locale={locale}
      onLocaleChange={(next) => {
        onLocaleChange(next);
        setLocale(next);
      }}
    />
  );
}

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
});

function renderToggle(
  uiLocale: Locale,
  onLocaleChange: (locale: Locale) => void,
) {
  container = document.createElement("div");
  document.body.append(container);

  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale={uiLocale}>
        <InteractiveLanguageToggle onLocaleChange={onLocaleChange} />
      </I18nProvider>
    </MantineProvider>,
  );
}

test.each(UI_LOCALES)(
  "names each language in its own language when the UI is %s",
  async (uiLocale) => {
    renderToggle(uiLocale, vi.fn());

    await Promise.all(
      OPTIONS.map(async (option) => {
        const button = page.getByRole("button", {
          name: option.name,
          exact: true,
        });
        await expect.element(button).toHaveAttribute("lang", option.code);
        await expect.element(button).toHaveAttribute("dir", option.dir);
      }),
    );
  },
);

test("changes the selected language through accessible controls", async () => {
  const onLocaleChange = vi.fn();
  renderToggle("en", onLocaleChange);

  const spanish = page.getByRole("button", { name: "Español", exact: true });
  await expect.element(spanish).toHaveAttribute("aria-pressed", "false");

  await spanish.click();

  expect(onLocaleChange).toHaveBeenCalledWith("es");
  await expect.element(spanish).toHaveAttribute("aria-pressed", "true");
});
