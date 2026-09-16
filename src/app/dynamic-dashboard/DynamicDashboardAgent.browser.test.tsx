import { expect, test } from "vitest";
import { page } from "vitest/browser";
import { renderAgent } from "../../components/UserFacingAgent/new-thread-test-fixture";

test("real SDK agent keeps its thread, draft and anchored composer through stage controls and resize", async () => {
  await page.viewport(1440, 1000);
  const agent = renderAgent("dynamic-dashboard");
  const composer = page.getByTestId("copilot-chat-textarea");
  await expect.element(composer).toBeVisible();
  const threadId = agent.threadId;
  await composer.fill("Keep this unsent question");
  expect(document.querySelectorAll(".user-facing-agent")).toHaveLength(1);
  await page.getByRole("button", { name: "Expand ↗", exact: true }).click();
  await page
    .getByRole("button", { name: "Lock expanded stage", exact: true })
    .click();
  await page.viewport(390, 844);
  await expect.element(composer).toHaveValue("Keep this unsent question");
  expect(agent.threadId).toBe(threadId);
  expect(document.querySelectorAll(".user-facing-agent")).toHaveLength(1);
  const bounds = composer.element().getBoundingClientRect();
  const stage = document.querySelector(".spg-stage")?.getBoundingClientRect();
  if (!stage) throw new Error("Missing main stage");
  expect(bounds.top).toBeGreaterThanOrEqual(stage.top);
  expect(bounds.bottom).toBeLessThanOrEqual(stage.bottom);
  expect(bounds.right).toBeLessThanOrEqual(stage.right);
  expect(bounds.height).toBeGreaterThan(0);
  expect(composer.element().closest('[role="log"]')).toBeNull();
  await page
    .getByRole("button", { name: "Unlock expanded stage", exact: true })
    .click();
  await page.getByRole("button", { name: "Collapse ↙", exact: true }).click();
  await expect.element(composer).toHaveValue("Keep this unsent question");
});
