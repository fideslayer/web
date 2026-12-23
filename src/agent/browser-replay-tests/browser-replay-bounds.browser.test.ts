vi.mock("../browser-telemetry", { spy: true });
import { expect, test, vi } from "vitest";
import { browserDomScope } from "../browser-dom-scope";
import {
  makeAgent,
  observe,
  dispose,
  requested,
  send,
  finishStream,
  threadId,
  runId,
  secret,
  receipts,
} from "../browser-observability-tests/browser-observability-test-fixture";

test("one actual SDK replay request caps pending server receipts and disposal releases every listener", async () => {
  const agent = makeAgent();
  observe(agent, { emit: receipts, receiptMs: 5000 });
  const running = agent.runAgent({ runId });
  await vi.waitFor(() => expect(requested).toBeDefined());
  for (let index = 0; index < 40; index++) {
    const serverId = crypto.randomUUID();
    const messageId = crypto.randomUUID();
    send({ type: "RUN_STARTED", threadId, runId: serverId });
    send({ type: "TEXT_MESSAGE_START", messageId, role: "assistant" });
    send({ type: "TEXT_MESSAGE_CONTENT", messageId, delta: secret });
    send({ type: "TEXT_MESSAGE_END", messageId });
    send({ type: "RUN_FINISHED", threadId, runId: serverId });
  }
  finishStream();
  await running;
  expect(agent.messages).toHaveLength(40);
  expect(
    receipts.mock.calls.filter(([event]) => event === "completed"),
  ).toHaveLength(40);
  expect(browserDomScope(agent).listeners.size).toBe(32);
  dispose();
  expect(browserDomScope(agent).listeners.size).toBe(0);
});
