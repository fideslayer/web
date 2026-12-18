import { expect, onTestFinished, test, vi } from "vitest";
import { createBrowserRun } from "../browser-run/browser-run-receipt";

test("concurrent run instances only acknowledge their own committed message", async () => {
  vi.useFakeTimers();
  const host = document.createElement("div");
  document.body.append(host);
  const firstIdentity = {
    runId: crypto.randomUUID(),
    threadId: crypto.randomUUID(),
  };
  const secondIdentity = {
    runId: crypto.randomUUID(),
    threadId: crypto.randomUUID(),
  };
  const firstEmit = vi.fn<Parameters<typeof createBrowserRun>[1]>();
  const secondEmit = vi.fn<Parameters<typeof createBrowserRun>[1]>();
  const first = createBrowserRun(firstIdentity, firstEmit, 40, 20, true, {
    roots: new Set([host]),
    listeners: new Set(),
  });
  const second = createBrowserRun(secondIdentity, secondEmit, 40, 20, true, {
    roots: new Set([host]),
    listeners: new Set(),
  });
  onTestFinished(() => {
    first.dispose();
    second.dispose();
    host.remove();
    vi.useRealTimers();
  });
  const firstMessage = crypto.randomUUID();
  const secondMessage = crypto.randomUUID();
  first.content(firstMessage);
  second.content(secondMessage);
  const render = (surface: string, id: string) => {
    const region = document.createElement("div");
    region.className = surface;
    const message = document.createElement("div");
    message.dataset.testid = "copilot-assistant-message";
    message.dataset.messageId = id;
    const content = document.createElement("div");
    content.append(document.createElement("p"));
    message.append(content);
    region.append(message);
    host.append(region);
  };
  render("agent-assistant-chat", crypto.randomUUID());
  await Promise.resolve();
  expect(firstEmit.mock.calls.map(([event]) => event)).not.toContain(
    "dom_received",
  );
  expect(secondEmit.mock.calls.map(([event]) => event)).not.toContain(
    "dom_received",
  );
  render("user-facing-agent-chat", firstMessage);
  await Promise.resolve();
  expect(
    firstEmit.mock.calls.find(([event]) => event === "dom_received")?.[1],
  ).toMatchObject(firstIdentity);
  expect(secondEmit.mock.calls.map(([event]) => event)).not.toContain(
    "dom_received",
  );
  render("agent-assistant-chat", secondMessage);
  await Promise.resolve();
  expect(
    secondEmit.mock.calls.find(([event]) => event === "dom_received")?.[1],
  ).toMatchObject(secondIdentity);
  first.finish("completed");
  second.finish("completed");
  vi.advanceTimersByTime(100);
  for (const emit of [firstEmit, secondEmit]) {
    expect(
      emit.mock.calls.filter(([event]) => event === "dom_received"),
    ).toHaveLength(1);
    expect(emit.mock.calls.map(([event]) => event)).not.toContain(
      "receipt_missing",
    );
  }
  expect(vi.getTimerCount()).toBe(0);
});
