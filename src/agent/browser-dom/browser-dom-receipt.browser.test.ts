import { expect, onTestFinished, test, vi } from "vitest";
import { watchAssistantReceipt } from "./browser-dom-receipt";
import { createBrowserRun } from "../browser-run/browser-run-receipt";

function message(id: string) {
  const element = document.createElement("div");
  element.dataset.testid = "copilot-assistant-message";
  element.dataset.messageId = id;
  const content = document.createElement("div");
  element.append(content);
  return { element, content };
}

test("only matching committed content inside the assistant region counts; disconnect cancels queued checks", async () => {
  const region = document.createElement("div");
  region.className = "user-facing-agent-chat";
  const outside = message("own");
  outside.content.append(document.createElement("p"));
  const old = message("previous");
  old.content.append(document.createElement("p"));
  const own = message("own");
  region.append(old.element, own.element);
  document.body.append(outside.element, region);
  const received = vi.fn();
  const disconnect = watchAssistantReceipt(new Set(["own"]), received, {
    roots: new Set([region]),
    listeners: new Set(),
  });
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(received).not.toHaveBeenCalled();
  own.content.append(document.createElement("p"));
  await vi.waitFor(() => expect(received).toHaveBeenCalledOnce());
  disconnect();
  received.mockClear();
  own.content.append(document.createElement("p"));
  const queuedDisconnect = watchAssistantReceipt(new Set(["own"]), received, {
    roots: new Set([region]),
    listeners: new Set(),
  });
  queuedDisconnect();
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(received).not.toHaveBeenCalled();
  outside.element.remove();
  region.remove();
});

function stalledRun() {
  vi.useFakeTimers();
  const region = document.createElement("div");
  region.className = "user-facing-agent-chat";
  const own = message("own");
  region.append(own.element);
  document.body.append(region);
  const emit = vi.fn<Parameters<typeof createBrowserRun>[1]>();
  const disconnect = vi.spyOn(MutationObserver.prototype, "disconnect");
  const run = createBrowserRun(
    { runId: crypto.randomUUID(), threadId: crypto.randomUUID() },
    emit,
    40,
    20,
    false,
    { roots: new Set([region]), listeners: new Set() },
  );
  onTestFinished(() => {
    run.dispose();
    region.remove();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });
  run.content("own");
  vi.advanceTimersByTime(40);
  expect(emit.mock.calls.map(([event]) => event)).toEqual([
    "initialized",
    "first_content",
    "stalled",
  ]);
  expect(disconnect).toHaveBeenCalledOnce();
  expect(vi.getTimerCount()).toBe(0);
  return { run, own, emit, disconnect };
}

test.each(["before completion", "after completion", "never"])(
  "stalled content commits %s without another delta",
  async (commit) => {
    const { run, own, emit, disconnect } = stalledRun();
    // Use the real browser DOM and MutationObserver, not a receipt watcher stub.
    if (commit === "before completion") {
      own.content.append(document.createElement("p"));
      await Promise.resolve();
    }
    expect(emit.mock.calls.map(([event]) => event)).not.toContain(
      "dom_received",
    );
    run.finish("completed");
    await Promise.resolve();
    if (commit === "after completion") {
      own.content.append(document.createElement("p"));
      await Promise.resolve();
    }
    vi.advanceTimersByTime(100);
    expect(emit.mock.calls.map(([event]) => event)).toEqual([
      "initialized",
      "first_content",
      "stalled",
      "completed",
      commit === "never" ? "receipt_missing" : "dom_received",
    ]);
    expect(disconnect).toHaveBeenCalledTimes(2);
    expect(vi.getTimerCount()).toBe(0);
  },
);

test("permanent stalls disconnect; disposal cancels a restarted receipt window", async () => {
  const { run, own, emit, disconnect } = stalledRun();
  own.content.append(document.createElement("p"));
  await Promise.resolve();
  vi.advanceTimersByTime(10_000);
  expect(disconnect).toHaveBeenCalledOnce();
  expect(emit).toHaveBeenCalledTimes(3);
  expect(vi.getTimerCount()).toBe(0);
  run.finish("completed");
  run.dispose();
  const count = emit.mock.calls.length;
  await Promise.resolve();
  vi.advanceTimersByTime(100);
  expect(emit).toHaveBeenCalledTimes(count);
  expect(disconnect).toHaveBeenCalledTimes(2);
  expect(vi.getTimerCount()).toBe(0);
});
