import { expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import {
  createRuntimeFixture,
  renderAgent,
} from "../../../components/UserFacingAgent/new-thread.browser-test-fixture";

// Protocol integration, not a live backend E2E: bytes pass through real HttpAgent
// STATE_SNAPSHOT handling and the production CopilotKit subscription.
test("checkpoint snapshots insert, move, remove; new thread clears and reconnect restores", async () => {
  await page.viewport(1440, 1000);
  const runtime = createRuntimeFixture();
  const agent = renderAgent("dynamic-dashboard");
  const composer = page.getByTestId("copilot-chat-textarea");
  await expect.element(composer).toBeVisible();
  const mountedAgent = document.querySelector(".user-facing-agent");
  const threadId = agent.threadId;
  expect(document.querySelectorAll(".spg-plugin")).toHaveLength(0);
  await composer.fill("Arrange my workspace");
  await page.getByTestId("copilot-send-button").click();
  await vi.waitFor(() => {
    expect(runtime.requests).toHaveLength(1);
  });
  const writeApproval = { alwaysApprovedTools: [], marker: "untouched" };
  const checkpoint = (home: string) => ({
    dashboard: {
      version: 1,
      blocks: [{ id: "clock-1", type: "clock", home, timeZone: "UTC" }],
    },
    writeApproval,
  });
  runtime.snapshot(checkpoint("11"));
  await expect.element(page.getByText("UTC", { exact: true })).toBeVisible();
  const plugin = () => document.querySelector<HTMLElement>(".spg-plugin");
  await expect.poll(() => plugin()?.style.gridColumn).toBe("1 / span 1");
  expect(agent.state).toEqual(checkpoint("11"));
  const draft = "Keep this draft while blocks move";
  await composer.fill(draft);
  const composerBeforeMove = composer.element();
  runtime.snapshot(checkpoint("24"));
  await expect.poll(() => plugin()?.style.gridColumn).toBe("4 / span 1");
  expect(plugin()?.style.gridRow).toBe("2 / span 1");
  expect(agent.state).toEqual(checkpoint("24"));
  expect(composer.element()).toBe(composerBeforeMove);
  await expect.element(composer).toHaveValue(draft);
  expect(document.querySelector(".user-facing-agent")).toBe(mountedAgent);
  expect(agent.threadId).toBe(threadId);
  runtime.snapshot({ dashboard: { version: 1, blocks: [] }, writeApproval });
  await expect
    .poll(() => document.querySelectorAll(".spg-plugin").length)
    .toBe(0);
  runtime.snapshot(checkpoint("14"));
  await expect.element(page.getByText("UTC", { exact: true })).toBeVisible();
  const malformed = {
    dashboard: {
      version: 1,
      blocks: [{ id: "unknown", type: "unsupported", home: "11" }],
    },
    writeApproval,
  };
  runtime.snapshot(malformed);
  await expect
    .poll(() => document.querySelectorAll(".spg-plugin").length)
    .toBe(0);
  expect(agent.state).toEqual(malformed);
  runtime.snapshot(checkpoint("14"));
  await expect.element(page.getByText("UTC", { exact: true })).toBeVisible();
  runtime.finish();
  await expect.poll(() => agent.isRunning).toBe(false);
  await page.getByRole("button", { name: "New thread", exact: true }).click();
  await expect
    .poll(() => document.querySelectorAll(".spg-plugin").length)
    .toBe(0);
  expect(agent.state).toEqual({});
  expect(agent.threadId).not.toBe(threadId);
  // Reconnection replay is server-owned. Exercise a fresh SDK run for the old
  // thread receiving its saved snapshot; do not seed React or agent.setState.
  agent.threadId = threadId;
  const reconnect = agent.runAgent();
  await vi.waitFor(() => {
    expect(runtime.requests).toHaveLength(2);
  });
  runtime.snapshot(checkpoint("14"));
  await expect.element(page.getByText("UTC", { exact: true })).toBeVisible();
  expect(plugin()?.style.gridColumn).toBe("4 / span 1");
  expect(agent.state).toEqual(checkpoint("14"));
  runtime.finish();
  await reconnect;
});
