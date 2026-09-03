import { useState } from "react";
import { createRoot } from "react-dom/client";
import { MantineProvider } from "@mantine/core";
import { afterEach, expect, test } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../i18n";
import { LanguageToggle } from "./LanguageToggle";

function InteractiveLanguageToggle() {
  const [locale, setLocale] = useState<"en" | "es" | "he" | "hi">("en");
  return <LanguageToggle locale={locale} onLocaleChange={setLocale} />;
}

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
});

test("changes the selected language through accessible controls", async () => {
  container = document.createElement("div");
  document.body.append(container);

  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <InteractiveLanguageToggle />
      </I18nProvider>
    </MantineProvider>,
  );

  const spanish = page.getByRole("button", { name: "Spanish" });
  await expect.element(spanish).toHaveAttribute("aria-pressed", "false");

  await spanish.click();

  await expect.element(spanish).toHaveAttribute("aria-pressed", "true");
});
