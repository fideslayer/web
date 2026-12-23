import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../../../i18n";
import { RunSetupResourceState } from "../resource-state/RunSetupResourceState";

let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  container = undefined;
  root = undefined;
});

test("identifies unavailable Run setup prerequisites and retries recovery", async () => {
  const onRetry = vi.fn();
  renderRunSetupResourceState(onRetry);

  const alert = page.getByRole("alert", {
    name: "Run setup could not be loaded",
  });
  await expect.element(alert).toHaveTextContent("Flows could not be loaded.");
  await expect.element(alert).toHaveTextContent("Reports could not be loaded.");

  await page.getByRole("button", { name: "Try again" }).click();
  expect(onRetry).toHaveBeenCalledOnce();
});

function renderRunSetupResourceState(onRetry: () => void) {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <RunSetupResourceState
          isRetrying={false}
          onRetry={onRetry}
          state="unavailable"
          unavailableResources={["flows", "reports"]}
        />
      </I18nProvider>
    </MantineProvider>,
  );
}
