import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../../../../i18n";
import { SystemRunsResourceState } from "../SystemRunsResourceState";

let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  container = undefined;
  root = undefined;
});

test("names unavailable System Run prerequisites and retries recovery", async () => {
  const onRetry = vi.fn();
  renderSystemRunsResourceState(onRetry, false);

  const alert = page.getByRole("alert", {
    name: "System Runs could not be loaded",
  });
  await expect.element(alert).toHaveTextContent("Flows could not be loaded.");
  await expect.element(alert).toHaveTextContent("Runs could not be loaded.");
  await expect.element(alert).not.toHaveTextContent("Retrying System Runs…");

  await page.getByRole("button", { name: "Try again" }).click();
  expect(onRetry).toHaveBeenCalledOnce();
});

test("announces retry progress while retrying System Runs", async () => {
  const onRetry = vi.fn();
  renderSystemRunsResourceState(onRetry, true);

  const alert = page.getByRole("alert", {
    name: "System Runs could not be loaded",
  });
  await expect.element(alert).toHaveTextContent("Flows could not be loaded.");
  await expect.element(alert).toHaveTextContent("Runs could not be loaded.");
  await expect.element(alert).toHaveTextContent("Retrying System Runs…");
  await expect
    .element(page.getByRole("button", { name: "Try again" }))
    .toHaveAttribute("data-loading", "true");
});

function renderSystemRunsResourceState(
  onRetry: () => void,
  isRetrying: boolean,
) {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <SystemRunsResourceState
          isRetrying={isRetrying}
          onRetry={onRetry}
          state="unavailable"
          unavailableResources={["flows", "runs"]}
        />
      </I18nProvider>
    </MantineProvider>,
  );
}
