import { expect, test } from "vitest";
import { page } from "vitest/browser";
import { pickerFixture } from "./SystemsPicker.browser-test-fixture";

test("picker search resets pagination, reports matches, and preserves selection", async () => {
  const f = pickerFixture();
  await f.send("show systems");
  f.open();
  await page.getByRole("button", { name: "Next systems", exact: true }).click();
  await expect
    .element(page.getByRole("button", { name: "System 8", exact: true }))
    .toBeVisible();

  const search = page.getByRole("searchbox", { name: "Search systems" });
  await search.fill("  sYsTeM 1 ");
  await expect
    .element(page.getByText("Showing 1 of 10 systems.", { exact: true }))
    .toBeVisible();
  await expect
    .element(page.getByRole("button", { name: "System 1", exact: true }))
    .toBeVisible();
  await expect
    .element(page.getByRole("button", { name: "System 8", exact: true }))
    .not.toBeInTheDocument();
  await expect
    .element(
      page.getByRole("button", { name: "Previous systems", exact: true }),
    )
    .toBeDisabled();

  await page.getByRole("button", { name: "System 1", exact: true }).click();
  await expect
    .element(page.getByRole("button", { name: "System 1", exact: true }))
    .not.toBeInTheDocument();
  f.runtime.finish();
  await expect.poll(() => f.agent.isRunning).toBe(false);
  await page
    .getByRole("button", { name: "Change system", exact: true })
    .click();
  await expect
    .element(
      page.getByText("The assistant is using System 1 as context.", {
        exact: true,
      }),
    )
    .toBeVisible();

  await search.fill("missing");
  await expect
    .element(page.getByText("No systems match your search.", { exact: true }))
    .toBeVisible();
  await page
    .getByRole("button", { name: "Clear search", exact: true })
    .first()
    .click();
  await expect.element(search).toHaveFocus();
  await expect.element(search).toHaveValue("");
  await expect
    .element(page.getByRole("button", { name: "System 0", exact: true }))
    .toBeVisible();
});
