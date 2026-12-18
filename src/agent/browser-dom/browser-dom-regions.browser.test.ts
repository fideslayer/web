import { expect, onTestFinished, test, vi } from "vitest";
import { createBrowserRun } from "../browser-run/browser-run-receipt";

test.each(
  ["user-facing-agent-chat", "agent-assistant-chat"].flatMap((surface) =>
    ["mount", "replace"].flatMap((change) =>
      ["before terminal", "after terminal"].map((timing) => ({
        surface,
        change,
        timing,
      })),
    ),
  ),
)(
  "$surface $change $timing receives committed content",
  async ({ surface, change, timing }) => {
    vi.useFakeTimers();
    const host = document.createElement("div");
    const decoy = document.createElement("div");
    decoy.className = surface;
    const previous = document.createElement("div");
    previous.className = surface;
    // An earlier matching region must not hide a later active surface.
    if (change === "replace") host.append(decoy, previous);
    document.body.append(host);
    const emit = vi.fn<Parameters<typeof createBrowserRun>[1]>();
    const disconnect = vi.spyOn(MutationObserver.prototype, "disconnect");
    const run = createBrowserRun(
      { runId: crypto.randomUUID(), threadId: crypto.randomUUID() },
      emit,
      40,
      20,
      false,
      { roots: new Set([host]), listeners: new Set() },
    );
    onTestFinished(() => {
      run.dispose();
      host.remove();
      vi.restoreAllMocks();
      vi.useRealTimers();
    });
    const id = crypto.randomUUID();
    run.content(id);
    await Promise.resolve();
    expect(emit.mock.calls.map(([event]) => event)).not.toContain(
      "dom_received",
    );
    if (timing === "after terminal") run.finish("completed");
    const region = document.createElement("div");
    region.className = surface;
    const message = document.createElement("div");
    message.dataset.testid = "copilot-assistant-message";
    message.dataset.messageId = "previous-sdk-message";
    const content = document.createElement("div");
    content.append(document.createElement("p"));
    message.append(content);
    region.append(message);
    if (change === "replace") previous.replaceWith(region);
    else host.append(region);
    await Promise.resolve();
    expect(emit.mock.calls.map(([event]) => event)).not.toContain(
      "dom_received",
    );
    const current = message.cloneNode(true);
    if (!(current instanceof HTMLElement))
      throw new Error("Expected an HTML message element");
    current.dataset.messageId = id;
    region.append(current);
    await Promise.resolve();
    expect(emit.mock.calls.map(([event]) => event)).toContain("dom_received");
    expect(disconnect).toHaveBeenCalledOnce();
    if (timing === "before terminal") run.finish("completed");
    vi.advanceTimersByTime(100);
    expect(
      emit.mock.calls.filter(([event]) => event === "dom_received"),
    ).toHaveLength(1);
    expect(emit.mock.calls.map(([event]) => event)).not.toContain(
      "receipt_missing",
    );
    expect(vi.getTimerCount()).toBe(0);
  },
);

test.each(["stall", "timeout", "dispose"])(
  "observation without a mounted region ends on %s",
  async (end) => {
    vi.useFakeTimers();
    const host = document.createElement("div");
    const emit = vi.fn<Parameters<typeof createBrowserRun>[1]>();
    const disconnect = vi.spyOn(MutationObserver.prototype, "disconnect");
    const run = createBrowserRun(
      { runId: crypto.randomUUID(), threadId: crypto.randomUUID() },
      emit,
      40,
      20,
      false,
      { roots: new Set([host]), listeners: new Set() },
    );
    onTestFinished(() => {
      run.dispose();
      host.remove();
      vi.restoreAllMocks();
      vi.useRealTimers();
    });
    run.content("own");
    if (end === "timeout") run.finish("completed");
    if (end === "dispose") run.dispose();
    vi.advanceTimersByTime(100);
    expect(disconnect).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
    const count = emit.mock.calls.length;
    host.className = "agent-assistant-chat";
    document.body.append(host);
    await Promise.resolve();
    vi.advanceTimersByTime(10_000);
    expect(emit).toHaveBeenCalledTimes(count);
    expect(disconnect).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  },
);
