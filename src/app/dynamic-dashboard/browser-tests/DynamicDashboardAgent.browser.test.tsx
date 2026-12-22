import { expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import {
  createRuntimeFixture,
  renderAgent,
} from "../../../components/UserFacingAgent/new-thread.browser-test-fixture";

test("real SDK can send a multiline draft at the 700px screenshot viewport", async () => {
  await page.viewport(1000, 700);
  const runtime = createRuntimeFixture();
  const agent = renderAgent("dynamic-dashboard");
  const composer = page.getByTestId("copilot-chat-textarea");
  const send = page.getByTestId("copilot-send-button");
  await expect.element(composer).toBeVisible();
  agent.setMessages([
    {
      id: "history",
      role: "assistant",
      content: "Previous answer. ".repeat(100),
    },
  ]);
  const draft = "A multiline question\n".repeat(12);
  await composer.fill(draft);
  for (const control of [composer, send]) {
    const bounds = control.element().getBoundingClientRect();
    const stage = document.querySelector(".spg-stage")?.getBoundingClientRect();
    if (!stage) throw new Error("Missing main stage");
    expect(bounds.top).toBeGreaterThanOrEqual(stage.top);
    expect(bounds.bottom).toBeLessThanOrEqual(stage.bottom);
    expect(bounds.bottom).toBeLessThanOrEqual(700);
    expect(bounds.left).toBeGreaterThanOrEqual(stage.left);
    expect(bounds.right).toBeLessThanOrEqual(stage.right);
    expect(bounds.height).toBeGreaterThan(0);
    const hit = document.elementFromPoint(
      bounds.x + bounds.width / 2,
      bounds.y + bounds.height / 2,
    );
    expect(control.element().contains(hit)).toBe(true);
  }
  await send.click();
  await vi.waitFor(() => {
    expect(runtime.requests).toHaveLength(1);
  });
  expect(runtime.requests[0]?.messages.at(-1)?.content).toBe(draft.trim());
  runtime.finish();
  await expect.element(composer).toHaveValue("");
});

test("compact dashboard keeps a readable SDK transcript and reachable send action", async () => {
  await page.viewport(390, 844);
  const runtime = createRuntimeFixture();
  const agent = renderAgent("dynamic-dashboard");
  const composer = page.getByTestId("copilot-chat-textarea");
  const send = page.getByTestId("copilot-send-button");
  await expect.element(composer).toBeVisible();
  agent.setMessages([
    {
      id: "compact-history",
      role: "assistant",
      content: "A readable transcript remains available in the compact stage.",
    },
  ]);
  await expect
    .element(
      page.getByText(
        "A readable transcript remains available in the compact stage.",
        { exact: true },
      ),
    )
    .toBeVisible();
  const transcript = page.getByTestId("copilot-scroll-content").element();
  await vi.waitFor(() =>
    expect(transcript.clientHeight).toBeGreaterThanOrEqual(80),
  );
  await composer.fill("Can you continue this work?");
  const bounds = send.element().getBoundingClientRect();
  expect(bounds.height).toBeGreaterThan(0);
  expect(bounds.bottom).toBeLessThanOrEqual(844);
  const hit = document.elementFromPoint(
    bounds.x + bounds.width / 2,
    bounds.y + bounds.height / 2,
  );
  expect(send.element().contains(hit)).toBe(true);
  await send.click();
  await vi.waitFor(() => expect(runtime.requests).toHaveLength(1));
  runtime.finish();
});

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
