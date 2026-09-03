import { useState } from "react";
import { createRoot } from "react-dom/client";
import { MantineProvider } from "@mantine/core";
import { expect, test } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../i18n";
import { LanguageToggle } from "./LanguageToggle";

function InteractiveLanguageToggle() {
  const [locale, setLocale] = useState<"en" | "es" | "he" | "hi">("en");
  return <LanguageToggle locale={locale} onLocaleChange={setLocale} />;
}

test("changes the selected language through accessible controls", async () => {
  const container = document.createElement("div");
  document.body.append(container);

  const root = createRoot(container);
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
  root.unmount();
  container.remove();
});
