import { HttpAgent } from "@ag-ui/client";
import { beforeEach, expect, test, vi } from "vitest";
import { subscribeBrowserObservability } from "./browser-observability";
import type { BrowserEmitter } from "./browser-telemetry";

const threadId = "10000000-0000-4000-8000-000000000001";
const emit = vi.fn<BrowserEmitter>();
const secret = "alice@example.test private-history";
beforeEach(() => {
  sessionStorage.clear();
  emit.mockClear();
});

async function restore(count: number, thread = threadId) {
  const runId = crypto.randomUUID();
  const messages = Array.from({ length: count }, () => ({
    id: crypto.randomUUID(),
    role: "assistant",
    content: secret,
  }));
  const events = [
    { type: "RUN_STARTED", threadId: thread, runId },
    { type: "MESSAGES_SNAPSHOT", messages },
    { type: "RUN_FINISHED", threadId: thread, runId },
  ];
  const agent = new HttpAgent({
    agentId: "default",
    threadId: thread,
    url: "http://localhost/agent",
    fetch: async () =>
      new Response(
        events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join(""),
        { headers: { "Content-Type": "text/event-stream" } },
      ),
  });
  const dispose = subscribeBrowserObservability(agent, { emit });
  await agent.runAgent({ runId });
  dispose();
}

test("reload reconstruction compares same-thread received history counts without retaining messages", async () => {
  await restore(3);
  expect(emit).toHaveBeenCalledWith(
    "history_expected_unknown",
    expect.objectContaining({ message_count: 3 }),
  );
  expect(sessionStorage.getItem("fideslayer.agent.observed-count.v1")).toBe(
    JSON.stringify({ threadId, count: 3 }),
  );
  emit.mockClear();
  // A new SDK instance and subscription, with only tab sessionStorage surviving reload.
  await restore(3);
  expect(emit).toHaveBeenCalledWith(
    "history_loaded",
    expect.objectContaining({ expected_count: 3, message_count: 3 }),
  );
  emit.mockClear();
  await restore(1);
  expect(emit).toHaveBeenCalledWith(
    "history_mismatch",
    expect.objectContaining({ expected_count: 3, message_count: 1 }),
  );
  expect(JSON.stringify(emit.mock.calls)).not.toContain(secret);
});

test("fresh empty and different-thread sessions never infer lost history", async () => {
  await restore(0);
  expect(emit).toHaveBeenCalledWith(
    "history_expected_unknown",
    expect.objectContaining({ message_count: 0 }),
  );
  await restore(4);
  emit.mockClear();
  await restore(0, crypto.randomUUID());
  expect(emit).toHaveBeenCalledWith(
    "history_expected_unknown",
    expect.objectContaining({ message_count: 0 }),
  );
  expect(emit.mock.calls.some(([event]) => event === "history_mismatch")).toBe(
    false,
  );
});

test("blocked storage is harmless and missing-history requires an established baseline", async () => {
  await restore(4);
  emit.mockClear();
  const agent = new HttpAgent({ threadId, url: "http://localhost/agent" });
  let dispose = subscribeBrowserObservability(agent, { emit, receiptMs: 10 });
  await vi.waitFor(() =>
    expect(emit).toHaveBeenCalledWith(
      "history_missing",
      expect.objectContaining({ expected_count: 4 }),
    ),
  );
  dispose();
  emit.mockClear();
  const blocked = vi
    .spyOn(Storage.prototype, "getItem")
    .mockImplementation(() => {
      throw new Error(secret);
    });
  dispose = subscribeBrowserObservability(agent, { emit, receiptMs: 10 });
  await vi.waitFor(() =>
    expect(emit).toHaveBeenCalledWith(
      "history_expected_unknown",
      expect.anything(),
    ),
  );
  dispose();
  blocked.mockRestore();
});

test("SDK reload with a new generated thread reports replacement before any snapshot", async () => {
  await restore(1);
  emit.mockClear();
  const agent = new HttpAgent({ url: "http://localhost/agent" });
  expect(agent.threadId).not.toBe(threadId);
  expect(agent.messages).toEqual([]);
  const dispose = subscribeBrowserObservability(agent, { emit, receiptMs: 10 });
  expect(emit).toHaveBeenCalledWith("history_replaced", {
    threadId: agent.threadId,
    previousThreadId: threadId,
    previous_count: 1,
    message_count: 0,
  });
  await vi.waitFor(() =>
    expect(emit).toHaveBeenCalledWith("history_expected_unknown", {
      threadId: agent.threadId,
      expected_count: undefined,
    }),
  );
  expect(emit.mock.calls.map(([event]) => event)).toEqual([
    "history_replaced",
    "history_expected_unknown",
  ]);
  expect(sessionStorage.getItem("fideslayer.agent.observed-count.v1")).toBe(
    JSON.stringify({ threadId, count: 1 }),
  );
  expect(JSON.stringify(emit.mock.calls)).not.toContain(secret);
  dispose();
});

test("intentional new chat is a replacement observation, never a same-thread loss claim", async () => {
  await restore(2);
  emit.mockClear();
  const newThread = crypto.randomUUID();
  await restore(0, newThread);
  expect(emit).toHaveBeenCalledWith("history_replaced", {
    threadId: newThread,
    previousThreadId: threadId,
    previous_count: 2,
    message_count: 0,
  });
  expect(emit).toHaveBeenCalledWith(
    "history_expected_unknown",
    expect.objectContaining({ threadId: newThread, message_count: 0 }),
  );
  expect(emit.mock.calls.map(([event]) => event)).not.toContain(
    "history_mismatch",
  );
  expect(emit.mock.calls.map(([event]) => event)).not.toContain(
    "history_missing",
  );
});

test("empty or invalid prior identities do not establish replacement", async () => {
  for (const saved of [
    { threadId, count: 0 },
    { threadId: secret, count: 3 },
  ]) {
    sessionStorage.setItem(
      "fideslayer.agent.observed-count.v1",
      JSON.stringify(saved),
    );
    emit.mockClear();
    await restore(0, crypto.randomUUID());
    expect(emit.mock.calls.map(([event]) => event)).not.toContain(
      "history_replaced",
    );
    expect(JSON.stringify(emit.mock.calls)).not.toContain(secret);
  }
});
