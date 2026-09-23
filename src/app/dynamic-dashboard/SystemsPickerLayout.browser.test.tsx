import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { pickerFixture } from "./SystemsPicker.browser-test-fixture";

test.each([1440, 390])(
  "%i px: pinned agent stays usable through pagination and restores on Escape",
  async (width) => {
    await page.viewport(width, 1000);
    const f = pickerFixture();
    await f.send("show systems");
    await page.getByRole("button", { name: "Expand ↗", exact: true }).click();
    await page
      .getByRole("button", { name: "Lock expanded stage", exact: true })
      .click();
    const stage = document.querySelector<HTMLElement>(".spg-stage");
    const composer = page.getByTestId("copilot-chat-textarea");
    const node = composer.element();
    await composer.fill("draft retained");
    f.open();
    await expect
      .element(page.getByRole("button", { name: "System 0", exact: true }))
      .toBeVisible();
    expect(stage?.inert).toBe(false);
    const top = stage?.getBoundingClientRect().top;
    const previous = document.querySelector(
      '[data-plugin-id="systems-picker-previous"]',
    );
    expect(top).toBe(previous?.getBoundingClientRect().top);
    await expect
      .element(
        page.getByRole("button", { name: "Previous systems", exact: true }),
      )
      .toBeDisabled();
    await page
      .getByRole("button", { name: "Next systems", exact: true })
      .click();
    await expect
      .element(page.getByRole("button", { name: "System 8", exact: true }))
      .toBeVisible();
    await expect
      .element(page.getByRole("button", { name: "Next systems", exact: true }))
      .toBeDisabled();
    await page
      .getByRole("button", { name: "Previous systems", exact: true })
      .click();
    await page.getByRole("button", { name: "System 0", exact: true }).click();
    await expect
      .element(page.getByRole("button", { name: "System 0", exact: true }))
      .not.toBeInTheDocument();
    expect(stage?.dataset.pinned).toBe("true");
    expect(stage?.dataset.state).toBe("expanded");
    expect(composer.element()).toBe(node);
    await expect.element(composer).toHaveValue("draft retained");
    f.runtime.finish();
    await expect.poll(() => f.agent.isRunning).toBe(false);
    const count = f.runtime.requests.length;
    await page
      .getByRole("button", { name: "Change system", exact: true })
      .click();
    await expect
      .element(page.getByRole("button", { name: "System 0", exact: true }))
      .toBeVisible();
    await composer.click();
    await userEvent.keyboard("{Escape}");
    await expect
      .element(page.getByRole("button", { name: "System 0", exact: true }))
      .not.toBeInTheDocument();
    expect(stage?.dataset.pinned).toBe("true");
    expect(f.runtime.requests).toHaveLength(count);
  },
);
