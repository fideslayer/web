import { HttpAgent } from "@ag-ui/client";
import { expect, test, vi } from "vitest";
import { subscribeBrowserObservability } from "../browser-observability";
import {
  threadId,
  emit,
  secret,
  restore,
} from "./browser-history-test-fixture";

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
