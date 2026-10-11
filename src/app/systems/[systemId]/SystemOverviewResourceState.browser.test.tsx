import { MantineProvider } from "@mantine/core";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { I18nProvider } from "../../../i18n";
import { SystemOverviewResourceState } from "./SystemOverviewResourceState";

let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  container = undefined;
  root = undefined;
});

test("announces System overview loading", async () => {
  renderSystemOverviewResourceState("loading", vi.fn());

  await expect.element(page.getByText("Loading System…")).toBeVisible();
});

test("retries an unavailable System overview", async () => {
  const onRetry = vi.fn();
  renderSystemOverviewResourceState("unavailable", onRetry);

  const alert = page.getByRole("alert", {
    name: "System could not be loaded",
  });
  await expect
    .element(alert)
    .toHaveTextContent("Check your connection and try again.");

  await page.getByRole("button", { name: "Try again" }).click();
  expect(onRetry).toHaveBeenCalledOnce();
  await expect
    .element(page.getByRole("link", { name: "Return to Systems" }))
    .toHaveAttribute("href", "/");
});

test("explains a missing System and offers a safe return", async () => {
  renderSystemOverviewResourceState("missing", vi.fn());

  const alert = page.getByRole("alert", { name: "System is unavailable" });
  await expect
    .element(alert)
    .toHaveTextContent(
      "may have been deleted or you may no longer have access",
    );
  await expect
    .element(page.getByRole("link", { name: "Return to Systems" }))
    .toHaveAttribute("href", "/");
});

function renderSystemOverviewResourceState(
  state: "loading" | "unavailable" | "missing",
  onRetry: () => void,
) {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <I18nProvider initialLocale="en">
        <MemoryRouter>
          <SystemOverviewResourceState
            isRetrying={false}
            onRetry={onRetry}
            state={state}
          />
        </MemoryRouter>
      </I18nProvider>
    </MantineProvider>,
  );
}
