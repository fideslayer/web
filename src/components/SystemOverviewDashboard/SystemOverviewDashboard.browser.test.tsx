import { MantineProvider } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { WorkspaceContextProvider } from "../../auth/workspace-context";
import { I18nProvider } from "../../i18n";
import { SystemOverviewDashboard } from "./SystemOverviewDashboard";

let container: HTMLDivElement | undefined;
let root: ReturnType<typeof createRoot> | undefined;

afterEach(() => {
  root?.unmount();
  container?.remove();
  container = undefined;
  root = undefined;
});

test("filters systems live, reports no matches, and restores the full list", async () => {
  renderDashboard();

  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Showing 2 of 2 systems");
  await page.getByRole("searchbox", { name: "Search systems" }).fill("portal");
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Showing 1 of 2 systems");
  await expect.element(page.getByText("Customer portal")).toBeVisible();
  await expect.element(page.getByText("Checkout")).not.toBeInTheDocument();
  await expect
    .element(page.getByLabelText("Systems summary"))
    .toHaveTextContent("Systems2");
  await userEvent.keyboard("{Escape}");
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Showing 2 of 2 systems");

  await page.getByRole("searchbox", { name: "Search systems" }).fill("missing");
  await expect.element(page.getByText("No matching systems")).toBeVisible();
  await expect
    .element(page.getByText("No Systems yet"))
    .not.toBeInTheDocument();
  await page
    .getByRole("search")
    .getByRole("button", { name: "Clear search" })
    .click();
  await expect
    .element(page.getByRole("searchbox", { name: "Search systems" }))
    .toHaveFocus();

  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent("Showing 2 of 2 systems");
  await expect.element(page.getByText("Checkout")).toBeVisible();
  await expect.element(page.getByText("Customer portal")).toBeVisible();
  await expect
    .element(page.getByLabelText("Systems summary"))
    .toHaveTextContent("Systems2");
});

test("keeps the original empty workspace state without search controls", async () => {
  renderDashboard(true);
  await expect.element(page.getByText("No Systems yet")).toBeVisible();
  await expect.element(page.getByRole("searchbox")).not.toBeInTheDocument();
});

function renderDashboard(empty = false) {
  const queryClient = new QueryClient();
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  root.render(
    <MantineProvider>
      <QueryClientProvider client={queryClient}>
        <I18nProvider initialLocale="en">
          <WorkspaceContextProvider fallbackWorkspaceIds={["development"]}>
            <MemoryRouter>
              <SystemOverviewDashboard
                cards={
                  empty
                    ? []
                    : [
                        {
                          id: "checkout-service",
                          name: "Checkout",
                          environmentCount: 1,
                          flowCount: 2,
                          reportCount: 1,
                          runCount: 3,
                        },
                        {
                          id: "customer-portal",
                          name: "Customer portal",
                          environmentCount: 1,
                          flowCount: 1,
                          reportCount: 0,
                          runCount: 0,
                        },
                      ]
                }
                onSelectSystem={() => {}}
              />
            </MemoryRouter>
          </WorkspaceContextProvider>
        </I18nProvider>
      </QueryClientProvider>
    </MantineProvider>,
  );
}
