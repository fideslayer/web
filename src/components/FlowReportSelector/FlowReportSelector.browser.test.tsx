import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../i18n";
import { FlowReportSelector } from "./FlowReportSelector";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
});

test("preserves Flow Report selections while report data is unavailable", async () => {
  const retry = vi.fn();
  container = document.createElement("div");
  document.body.append(container);

  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <FlowReportSelector
          isUnavailable
          onChange={() => undefined}
          onRetry={retry}
          reportIds={["checkout-readiness"]}
          reports={[]}
        />
      </I18nProvider>
    </MantineProvider>,
  );

  await expect
    .element(page.getByRole("alert"))
    .toHaveTextContent("Existing Report selections are preserved");
  await expect
    .element(page.getByRole("textbox", { name: "Reports to check" }))
    .toBeDisabled();

  await page.getByRole("button", { name: "Retry loading Reports" }).click();

  expect(retry).toHaveBeenCalledOnce();
});
