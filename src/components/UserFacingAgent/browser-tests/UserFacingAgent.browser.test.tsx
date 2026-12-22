import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import {
  createRuntimeFixture,
  renderAgent,
} from "../new-thread.browser-test-fixture";

const newThread = () =>
  page.getByRole("button", { name: "New thread", exact: true });
const composer = () => page.getByTestId("copilot-chat-textarea");

test.each(["sidebar", "page", "dynamic-dashboard"])(
  "%s: New thread rotates the SDK thread and clears messages, state and draft",
  async (surface) => {
    const agent = renderAgent(surface);
    await expect.element(newThread()).toBeVisible();
    const originalId = agent.threadId;
    agent.setMessages([
      { id: "old", role: "assistant", content: "Previous conversation" },
    ]);
    agent.setState({ previousContext: "private old context" });
    agent.pendingInterrupts = [
      { id: "old-pending-write", reason: "write_approval" },
    ];
    await expect
      .element(page.getByText("Previous conversation", { exact: true }))
      .toBeVisible();
    await composer().fill("Unsent draft");
    await newThread().click();
    await vi.waitFor(() => {
      expect(agent.threadId).not.toBe(originalId);
    });
    expect(agent.messages).toEqual([]);
    expect(agent.state).toEqual({});
    expect(agent.pendingInterrupts).toEqual([]);
    await expect.element(composer()).toHaveValue("");
    const nextId = agent.threadId;
    await newThread().click();
    await vi.waitFor(() => {
      expect(agent.threadId).not.toBe(nextId);
    });
  },
);

test("onboarding: each new thread has exactly one fresh welcome and no old conversation", async () => {
  const runtime = createRuntimeFixture();
  const agent = renderAgent("onboarding");
  await expect.element(newThread()).toBeVisible();
  await vi.waitFor(() => {
    expect(agent.messages).toHaveLength(1);
  });
  const oldId = agent.threadId;
  expect(agent.messages[0]?.id).toBe(`onboarding-welcome-${oldId}`);
  agent.addMessage({
    id: "old-user",
    role: "user",
    content: "Old onboarding answer",
  });
  await composer().fill("Old draft");
  await newThread().click();
  await vi.waitFor(() => {
    expect(agent.threadId).not.toBe(oldId);
    expect(agent.messages).toHaveLength(1);
    expect(agent.messages[0]?.id).toBe(`onboarding-welcome-${agent.threadId}`);
  });
  await expect.element(composer()).toHaveValue("");
  await expect
    .element(page.getByText("Old onboarding answer", { exact: true }))
    .not.toBeInTheDocument();
  const intermediateId = agent.threadId;
  await newThread().click();
  await vi.waitFor(() => {
    expect(agent.threadId).not.toBe(intermediateId);
    expect(agent.messages).toHaveLength(1);
    expect(agent.messages[0]?.id).toBe(`onboarding-welcome-${agent.threadId}`);
  });
  const welcome = agent.messages[0];
  await composer().fill("Fresh onboarding answer");
  await page.getByTestId("copilot-send-button").click();
  await vi.waitFor(() => {
    expect(runtime.requests).toHaveLength(1);
  });
  expect(runtime.requests[0]?.threadId).toBe(agent.threadId);
  expect(runtime.requests[0]?.messages).toEqual([
    expect.objectContaining({ id: welcome?.id, content: welcome?.content }),
    expect.objectContaining({ content: "Fresh onboarding answer" }),
  ]);
  runtime.finish();
  await expect.element(newThread()).toBeEnabled();
});

test.each(["sidebar", "page", "dynamic-dashboard"])(
  "%s: active response blocks switching; keyboard new thread preserves old history and sends under new id",
  async (surface) => {
    const runtime = createRuntimeFixture();
    const agent = renderAgent(surface);
    await expect.element(newThread()).toBeVisible();
    await composer().fill("First conversation");
    await page.getByTestId("copilot-send-button").click();
    await vi.waitFor(() => {
      expect(runtime.requests).toHaveLength(1);
    });
    const oldId = agent.threadId;
    await expect.element(newThread()).toBeDisabled();
    expect(agent.threadId).toBe(oldId);
    runtime.finish();
    await expect.element(newThread()).toBeEnabled();
    newThread().element().focus();
    await userEvent.keyboard("{Enter}");
    await vi.waitFor(() => {
      expect(agent.threadId).not.toBe(oldId);
    });
    const freshId = agent.threadId;
    await composer().fill("Second conversation");
    await page.getByTestId("copilot-send-button").click();
    await vi.waitFor(() => {
      expect(runtime.requests).toHaveLength(2);
    });
    expect(runtime.requests[1]?.threadId).toBe(freshId);
    expect(runtime.requests[1]?.messages).toEqual([
      expect.objectContaining({ content: "Second conversation" }),
    ]);
    expect(runtime.saved.get(oldId)).toEqual([
      expect.objectContaining({ content: "First conversation" }),
    ]);
    runtime.finish();
    await expect.element(newThread()).toBeEnabled();
    const bounds = newThread().element().getBoundingClientRect();
    expect(bounds.width).toBeGreaterThan(0);
    if (surface === "dynamic-dashboard") {
      const stage = document
        .querySelector(".spg-stage")
        ?.getBoundingClientRect();
      if (!stage) throw new Error("Missing main stage");
      expect(bounds.left).toBeGreaterThanOrEqual(stage.left);
      expect(bounds.right).toBeLessThanOrEqual(stage.right);
    } else {
      expect(bounds.right).toBeLessThanOrEqual(368);
    }
  },
  // Two streamed runs plus keyboard interaction can exceed 15s under coverage.
  30_000,
);
