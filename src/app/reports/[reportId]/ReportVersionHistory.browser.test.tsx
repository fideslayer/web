/* eslint-disable i18next/no-literal-string -- test fixtures pass English copy on purpose */
import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../../i18n";
import { ReportVersionHistory } from "./ReportVersionHistory";

let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  container = undefined;
  root = undefined;
});

test("explains unavailable version history without exposing a query error", async () => {
  const onRetry = vi.fn();
  renderReportVersionHistory(onRetry);

  const alert = page.getByRole("alert", {
    name: "Version history could not be loaded",
  });
  await expect
    .element(alert)
    .toHaveTextContent("The version history is unavailable right now.");
  await expect.element(alert).not.toHaveTextContent("Registry request failed");

  await page.getByRole("button", { name: "Try again" }).click();
  expect(onRetry).toHaveBeenCalledOnce();
});

function renderReportVersionHistory(onRetry: () => void) {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <ReportVersionHistory
          error={new Error("Registry request failed")}
          isLoading={false}
          onRetry={onRetry}
          versions={[]}
        />
      </I18nProvider>
    </MantineProvider>,
  );
}
