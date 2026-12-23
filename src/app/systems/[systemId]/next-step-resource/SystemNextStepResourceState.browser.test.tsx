import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../../../i18n";
import { SystemNextStepResourceState } from "./SystemNextStepResourceState";

let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  container = undefined;
  root = undefined;
});

test("names unavailable setup prerequisites and retries targeted recovery", async () => {
  const onRetry = vi.fn();
  renderSystemNextStepResourceState(onRetry);

  const alert = page.getByRole("alert", {
    name: "Recommended next step is unavailable",
  });
  await expect
    .element(alert)
    .toHaveTextContent("Environments could not be loaded.");
  await expect.element(alert).toHaveTextContent("Reports could not be loaded.");

  await page.getByRole("button", { name: "Try again" }).click();
  expect(onRetry).toHaveBeenCalledOnce();
});

function renderSystemNextStepResourceState(onRetry: () => void) {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <SystemNextStepResourceState
          isRetrying={false}
          onRetry={onRetry}
          state="unavailable"
          unavailableResources={["environments", "reports"]}
        />
      </I18nProvider>
    </MantineProvider>,
  );
}
