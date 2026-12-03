import { useState } from "react";
import { createRoot } from "react-dom/client";
import { MantineProvider } from "@mantine/core";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider, type Locale } from "../../i18n";
import { LanguageToggle } from "./LanguageToggle";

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

function renderToggle(onLocaleChange: (locale: Locale) => void) {
  container = document.createElement("div");
  document.body.append(container);

  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <InteractiveLanguageToggle onLocaleChange={onLocaleChange} />
      </I18nProvider>
    </MantineProvider>,
  );
}

test("shows each language by its own name with the matching lang and dir", async () => {
  renderToggle(vi.fn());

  const hebrew = page.getByText("עברית", { exact: true });
  await expect.element(hebrew).toHaveAttribute("lang", "he");
  await expect.element(hebrew).toHaveAttribute("dir", "rtl");

  const hindi = page.getByText("हिन्दी", { exact: true });
  await expect.element(hindi).toHaveAttribute("lang", "hi");
  await expect.element(hindi).toHaveAttribute("dir", "ltr");
});

test("calls onLocaleChange with the code and checks the selected radio", async () => {
  const onLocaleChange = vi.fn();
  renderToggle(onLocaleChange);

  const spanish = page.getByRole("radio", { name: /Español/ });
  await expect.element(spanish).toHaveAttribute("aria-checked", "false");

  await spanish.click();

  expect(onLocaleChange).toHaveBeenCalledWith("es");
  await expect.element(spanish).toHaveAttribute("aria-checked", "true");
});
