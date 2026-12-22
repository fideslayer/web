vi.mock("../browser-telemetry", { spy: true });
import { expect, test, vi } from "vitest";
import {
  container,
  makeAgent,
  requested,
  resetRequest,
  send,
  finishStream,
  threadId,
  runId,
  messageId,
  secret,
  eventNames,
  receipts,
  observe,
  dispose,
} from "./browser-observability-test-fixture";
test("real SDK empty and aborted streams use finite outcomes without exception messages", async () => {
  const agent = makeAgent();
  observe(agent, { emit: receipts });
  let running = agent.runAgent({ runId });
  await vi.waitFor(() => expect(requested).toBeDefined());
  send({ type: "RUN_STARTED", threadId, runId });
  send({ type: "RUN_FINISHED", threadId, runId });
  finishStream();
  await running;
  expect(eventNames()).toContain("empty");
  expect(eventNames()).not.toContain("dom_received");
  resetRequest();
  running = agent.runAgent({ runId: crypto.randomUUID() });
  await vi.waitFor(() => expect(requested).toBeDefined());
  agent.abortRun();
  await running.catch(() => {});
  await vi.waitFor(() => expect(eventNames().join(",")).toContain("aborted"));
  expect(JSON.stringify(receipts.mock.calls)).not.toContain(secret);
});

test("receipt missing, stall, and unsubscribe clean up observers and harmless timers", async () => {
  container.className = "user-facing-agent-chat";
  const disconnect = vi.spyOn(MutationObserver.prototype, "disconnect");
  const agent = makeAgent();
  observe(agent, {
    emit: receipts,
    receiptMs: 20,
    stallMs: 40,
  });
  const running = agent.runAgent({ runId });
  await vi.waitFor(() => expect(requested).toBeDefined());
  send({ type: "RUN_STARTED", threadId, runId });
  send({ type: "TEXT_MESSAGE_START", role: "assistant", messageId });
  send({ type: "TEXT_MESSAGE_CONTENT", messageId, delta: secret });
  send({ type: "TEXT_MESSAGE_END", messageId });
  send({ type: "RUN_FINISHED", threadId, runId });
  finishStream();
  await running;
  await vi.waitFor(() => expect(eventNames()).toContain("receipt_missing"));
  expect(disconnect).toHaveBeenCalled();
  resetRequest();
  const stalled = agent.runAgent({ runId: crypto.randomUUID() });
  await vi.waitFor(() => expect(requested).toBeDefined());
  await vi.waitFor(() => expect(eventNames()).toContain("stalled"));
  dispose();
  const count = receipts.mock.calls.length;
  agent.abortRun();
  await stalled.catch(() => {});
  await new Promise((resolve) => setTimeout(resolve, 60));
  expect(receipts.mock.calls).toHaveLength(count);
});

test("throwing telemetry cannot fail a real SDK run", async () => {
  const agent = makeAgent();
  observe(agent, {
    emit: () => {
      throw new Error(secret);
    },
  });
  const running = agent.runAgent({ runId });
  await vi.waitFor(() => expect(requested).toBeDefined());
  send({ type: "RUN_STARTED", threadId, runId });
  send({ type: "RUN_FINISHED", threadId, runId });
  finishStream();
  await expect(running).resolves.toBeDefined();
});

test("real stream RUN_ERROR exports a finite failure without its message", async () => {
  const agent = makeAgent();
  observe(agent, { emit: receipts });
  const running = agent.runAgent({ runId });
  await vi.waitFor(() => expect(requested).toBeDefined());
  send({ type: "RUN_STARTED", threadId, runId });
  send({ type: "RUN_ERROR", message: secret });
  finishStream();
  await running.catch(() => {});
  expect(eventNames()).toContain("failed");
  expect(JSON.stringify(receipts.mock.calls)).not.toContain(secret);
});
