import { expect, test } from "vitest";
import { page } from "vitest/browser";
import { plan, render } from "./plan-import-view.browser-test-fixture";

test("groups by System and keeps instructions collapsed until expanded", async () => {
  render();
  await expect
    .element(
      page.getByRole("heading", { name: "Checkout System", exact: true }),
    )
    .toBeVisible();
  await expect
    .element(
      page.getByRole("heading", { name: "Accounts System", exact: true }),
    )
    .toBeVisible();
  await expect
    .element(page.getByText("Complete payment safely.", { exact: true }))
    .not.toBeVisible();
  await page.getByText("Instructions", { exact: true }).first().click();
  await expect
    .element(page.getByText("Complete payment safely.", { exact: true }))
    .toBeVisible();
  await expect
    .element(page.getByText("Sign in safely.", { exact: true }))
    .not.toBeVisible();
});

test("fails closed on invalid plans even with a zero summary conflict count", async () => {
  const { onApprove } = render({ ...plan, valid: false });
  await expect
    .element(page.getByRole("button", { name: "Approve and apply" }))
    .toBeDisabled();
  expect(onApprove).not.toHaveBeenCalled();
});

test("shows successful destination links without prematurely closing", async () => {
  const { onApprove, onResolved } = render();
  await page.getByRole("button", { name: "Approve and apply" }).click();
  await expect
    .element(page.getByRole("link", { name: "Checkout System" }))
    .toHaveAttribute("href", "/systems/system-checkout");
  expect(onApprove).toHaveBeenCalledOnce();
  expect(onResolved).not.toHaveBeenCalled();
});

test("shows Flow budget warnings and a Too long badge without blocking approval", async () => {
  const { onApprove } = render({
    ...plan,
    warnings: [
      {
        code: "flow_instructions_budget",
        system: "Checkout System",
        flow: "Pay",
        rows: 25,
        limit: 20,
        message: "Split this Flow so each Flow has one behavior.",
      },
    ],
  });
  await expect
    .element(page.getByRole("alert"))
    .toHaveTextContent("Checkout System · Pay: 25/20 lines");
  await expect
    .element(page.getByText("Split this Flow so each Flow has one behavior."))
    .toBeVisible();
  await expect
    .element(page.getByText("Too long", { exact: true }))
    .toBeVisible();
  await expect
    .element(page.getByRole("button", { name: "Approve and apply" }))
    .toBeEnabled();
  expect(onApprove).not.toHaveBeenCalled();
});
