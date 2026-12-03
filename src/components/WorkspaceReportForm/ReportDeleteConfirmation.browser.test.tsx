/* eslint-disable i18next/no-literal-string -- test fixtures pass English copy on purpose */
import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../i18n";
import { ReportDeleteConfirmation } from "./ReportDeleteConfirmation";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  root = undefined;
  container = undefined;
});

test("confirms report deletion in a focus-managed dialog", async () => {
  const onCancel = vi.fn();
  const onConfirm = vi.fn();
  container = document.createElement("div");
  document.body.append(container);

  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <ReportDeleteConfirmation
          error="Registry is unavailable"
          isPending={false}
          name="Release readiness"
          onCancel={onCancel}
          onConfirm={onConfirm}
        />
      </I18nProvider>
    </MantineProvider>,
  );

  await expect
    .element(page.getByRole("dialog", { name: "Delete" }))
    .toBeVisible();
  await expect
    .element(page.getByRole("alert"))
    .toHaveTextContent("Registry is unavailable");

  await page.getByRole("button", { name: "Delete" }).click();
  expect(onConfirm).toHaveBeenCalledOnce();

  await page.getByRole("button", { name: "Cancel" }).click();
  expect(onCancel).toHaveBeenCalledOnce();
});
