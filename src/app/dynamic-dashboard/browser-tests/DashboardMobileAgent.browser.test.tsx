import { expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { pluginHomes } from "spatial-plugin-grid";
import {
  createRuntimeFixture,
  renderAgent,
} from "../../../components/UserFacingAgent/new-thread.browser-test-fixture";

function assertInsideViewport() {
  const stage = document.querySelector(".spg-stage")?.getBoundingClientRect();
  if (!stage) throw new Error("Missing main stage");
  expect(stage.left).toBeGreaterThanOrEqual(0);
  expect(stage.right).toBeLessThanOrEqual(390);
  for (const selector of [
    '[data-testid="copilot-chat-textarea"]',
    '[data-testid="copilot-send-button"]',
    ".spg-stage-actions",
  ]) {
    const control = document.querySelector(selector);
    if (!control) throw new Error(`Missing ${selector}`);
    const rect = control.getBoundingClientRect();
    expect(rect.left).toBeGreaterThanOrEqual(stage.left);
    expect(rect.right).toBeLessThanOrEqual(stage.right);
    expect(rect.top).toBeGreaterThanOrEqual(stage.top);
    expect(rect.bottom).toBeLessThanOrEqual(stage.bottom);
    expect(rect.bottom).toBeLessThanOrEqual(844);
    const hit = document.elementFromPoint(
      rect.x + rect.width / 2,
      rect.y + rect.height / 2,
    );
    expect(control.contains(hit)).toBe(true);
  }
}
test("mobile: all ten checkpoint homes preserve full usable SDK agent, expansion and pin", async () => {
  await page.viewport(390, 844);
  const runtime = createRuntimeFixture();
  const agent = renderAgent("dynamic-dashboard");
  const composer = page.getByTestId("copilot-chat-textarea");
  await expect.element(composer).toBeVisible();
  const thread = agent.threadId;
  await composer.fill("Arrange the dashboard");
  await page.getByTestId("copilot-send-button").click();
  await vi.waitFor(() => {
    expect(runtime.requests).toHaveLength(1);
  });
  runtime.snapshot({
    dashboard: {
      version: 1,
      blocks: pluginHomes.map((home) => ({
        id: `clock-${home}`,
        type: "clock",
        home,
        timeZone: "UTC",
      })),
    },
  });
  await expect
    .poll(() => document.querySelectorAll(".spg-plugin").length)
    .toBe(10);
  await composer.fill("Retain this draft");
  const mounted = composer.element();
  assertInsideViewport();
  await page.getByRole("button", { name: "Expand ↗", exact: true }).click();
  assertInsideViewport();
  await page
    .getByRole("button", { name: "Lock expanded stage", exact: true })
    .click();
  assertInsideViewport();
  await expect.element(composer).toHaveValue("Retain this draft");
  expect(composer.element()).toBe(mounted);
  expect(agent.threadId).toBe(thread);
  await page
    .getByRole("button", { name: "Unlock expanded stage", exact: true })
    .click();
  await page.getByRole("button", { name: "Collapse ↙", exact: true }).click();
  assertInsideViewport();
  runtime.finish();
});
