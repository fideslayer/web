import { afterEach, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import {
  cleanupDashboard,
  renderDashboard,
} from "./SystemOverviewDashboard.browser-test-fixture";

afterEach(cleanupDashboard);

test.each([1440, 390])(
  "filters and resets systems accessibly at %i px",
  async (width) => {
    await page.viewport(width, 900);
    renderDashboard();
    const search = page.getByRole("searchbox", { name: "Search systems" });
    const status = page.getByRole("combobox", { name: "Setup status" });

    await search.fill("checkout-id");
    await expect
      .element(page.getByText("Checkout", { exact: true }))
      .toBeVisible();
    await expect
      .element(page.getByRole("status"))
      .toHaveTextContent("Showing 1 of 3 systems");
    await status.selectOptions("needs-setup");
    await expect.element(status).toHaveValue("needs-setup");

    await search.click();
    await userEvent.tab();
    await userEvent.tab();
    const clear = page.getByRole("button", { name: "Clear filters" });
    await expect.element(clear).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect.element(search).toHaveValue("");
    await expect.element(status).toHaveValue("all");
    await expect.element(search).toHaveFocus();

    await status.selectOptions("first-run");
    await expect
      .element(page.getByText("Customer portal", { exact: true }))
      .toBeVisible();
    await search.fill("missing");
    await expect
      .element(page.getByRole("heading", { name: "No matching systems" }))
      .toBeVisible();
    await expect
      .element(page.getByRole("status"))
      .toHaveTextContent("Showing 0 of 3 systems");
    await clear.click();
    await status.selectOptions("has-runs");
    await expect
      .element(page.getByText("Run history", { exact: true }))
      .toBeVisible();

    await search.fill("portal");
    await page.getByRole("button", { name: "All systems" }).click();
    await expect.element(search).toHaveValue("");
    await expect.element(status).toHaveValue("all");
  },
);
