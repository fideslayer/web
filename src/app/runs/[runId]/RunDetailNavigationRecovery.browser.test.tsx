import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../../i18n";
import { RunDetailNavigationRecovery } from "./RunDetailNavigationRecovery";

let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  container = undefined;
  root = undefined;
});

test("keeps Run evidence review available while named navigation resources recover", async () => {
  const onRetry = vi.fn();
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <RunDetailNavigationRecovery
          isRetrying={false}
          onRetry={onRetry}
          unavailableResources={["flows", "runs"]}
        />
      </I18nProvider>
    </MantineProvider>,
  );

  const status = page.getByRole("status", {
    name: "Some Run context is unavailable",
  });
  await expect
    .element(status)
    .toHaveTextContent("You can still review this Run's evidence.");
  await expect
    .element(status)
    .toHaveTextContent("Linked Flow details could not be loaded.");
  await expect
    .element(status)
    .toHaveTextContent("Run list context could not be loaded.");

  await page.getByRole("button", { name: "Retry context" }).click();
  expect(onRetry).toHaveBeenCalledOnce();
});
