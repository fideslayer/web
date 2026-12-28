import "@mantine/core/styles.css";
import "../../../styles.css";
import { expect, test } from "vitest";
import { page } from "vitest/browser";
import { setup } from "./SelectedSystemContext.browser-test-fixture";

test.each([1000, 390])(
  "short %i px grids can expand a systems panel and show a selected system",
  async (width) => {
    await page.viewport(width, 700);
    const { runtime, send, block } = setup();
    await send("show systems");
    block();
    const panel = page.getByRole("region", {
      name: "Workspace systems",
      exact: true,
    });
    await panel
      .getByRole("button", { name: /Expand Workspace systems .* to 1x2/ })
      .click();
    await expect.element(panel).toHaveAttribute("data-state", "1x2");
    await page.getByRole("button", { name: /Use Alpha/ }).click();
    await expect
      .element(page.getByRole("button", { name: /Use Alpha/ }))
      .toHaveAttribute("aria-pressed", "true");
    await expect
      .element(page.getByText("Selected", { exact: true }))
      .toBeVisible();
    const selected = document.querySelector('button[aria-pressed="true"]');
    const frame = document.querySelector(".spg-plugin");
    expect(selected).not.toBeNull();
    expect(frame).not.toBeNull();
    if (selected && frame) {
      const bounds = selected.getBoundingClientRect();
      const outer = frame.getBoundingClientRect();
      expect(bounds.top).toBeGreaterThanOrEqual(outer.top);
      expect(bounds.bottom).toBeLessThanOrEqual(outer.bottom);
    }
    runtime.finish();
  },
);

test.each([
  { width: 1000, home: "11" },
  { width: 390, home: "11" },
  { width: 1000, home: "31" },
  { width: 390, home: "34" },
])(
  "default compact systems selector fits short $width px grid at $home",
  async ({ width, home }) => {
    await page.viewport(width, 700);
    const { runtime, send, block } = setup();
    await send("show compact systems");
    block([{ id: "systems", type: "workspace-systems", home }]);
    const selector = page.getByRole("combobox", {
      name: "Systems in this workspace",
      exact: true,
    });
    await expect.element(selector).toBeVisible();
    const assertBounds = () => {
      const select = document.querySelector(
        ".workspace-systems-selector select",
      );
      const frame = document.querySelector(".spg-plugin");
      expect(select).not.toBeNull();
      if (select && frame) {
        const bounds = select.getBoundingClientRect();
        const outer = frame.getBoundingClientRect();
        expect(bounds.top).toBeGreaterThanOrEqual(outer.top);
        expect(bounds.bottom).toBeLessThanOrEqual(outer.bottom);
      }
    };
    assertBounds();
    await selector.selectOptions("sys-a");
    await expect.element(selector).toHaveValue("sys-a");
    assertBounds();
    await selector.selectOptions("");
    await expect.element(selector).toHaveValue("");
    runtime.finish();
  },
);
