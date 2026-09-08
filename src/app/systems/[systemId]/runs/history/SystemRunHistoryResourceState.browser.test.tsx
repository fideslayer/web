import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../../../../i18n";
import { SystemRunHistoryResourceState } from "./SystemRunHistoryResourceState";

let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  container = undefined;
  root = undefined;
});

test("names unavailable Run History prerequisites and retries recovery", async () => {
  const onRetry = vi.fn();
  renderSystemRunHistoryResourceState(onRetry);

  const alert = page.getByRole("alert", {
    name: "Run history could not be loaded",
  });
  await expect.element(alert).toHaveTextContent("Flows could not be loaded.");
  await expect.element(alert).toHaveTextContent("Runs could not be loaded.");

  await page.getByRole("button", { name: "Try again" }).click();
  expect(onRetry).toHaveBeenCalledOnce();
});

function renderSystemRunHistoryResourceState(onRetry: () => void) {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <SystemRunHistoryResourceState
          isRetrying={false}
          onRetry={onRetry}
          state="unavailable"
          unavailableResources={["flows", "runs"]}
        />
      </I18nProvider>
    </MantineProvider>,
  );
}
