vi.mock("../browser-telemetry", { spy: true });
import { expect, test, vi } from "vitest";
import { CopilotKit } from "@copilotkit/react-core/v2";
import { ProductSurface } from "../browser-observability-tests/browser-product-surface-test-fixture";
import {
  root,
  container,
  makeAgent,
  observe,
  requested,
  send,
  finishStream,
  threadId,
  runId,
  messageId,
  secret,
  receipts,
} from "../browser-observability-tests/browser-observability-test-fixture";
const serverA = "40000000-0000-4000-8000-000000000004";
function textRun(id: string, message: string) {
  send({ type: "RUN_STARTED", threadId, runId: id });
  send({ type: "TEXT_MESSAGE_START", messageId: message, role: "assistant" });
  send({ type: "TEXT_MESSAGE_CONTENT", messageId: message, delta: secret });
  send({ type: "TEXT_MESSAGE_END", messageId: message });
  send({ type: "RUN_FINISHED", threadId, runId: id });
}

test.each(["user-facing-agent-chat", "agent-assistant-chat"])(
  "SDK replay cannot acknowledge another instance's preexisting same-ID DOM in %s",
  async (surface) => {
    const oldAgent = makeAgent();
    root.render(
      <CopilotKit
        agents__unsafe_dev_only={{ default: oldAgent }}
        showDevConsole={false}
      >
        <ProductSurface surface={surface} />
      </CopilotKit>,
    );
    await vi.waitFor(() =>
      expect(container.querySelector("textarea")).not.toBeNull(),
    );
    oldAgent.setMessages([
      { id: messageId, role: "assistant", content: secret },
    ]);
    await vi.waitFor(() =>
      expect(container.querySelector("[data-message-id]")).not.toBeNull(),
    );
    const replay = oldAgent.clone();
    observe(replay, { emit: receipts, receiptMs: 40 });
    const running = replay.runAgent({ runId });
    await vi.waitFor(() => expect(requested).toBeDefined());
    textRun(serverA, messageId);
    finishStream();
    await running;
    await new Promise((resolve) => setTimeout(resolve, 80));
    expect(receipts.mock.calls.map(([event]) => event)).not.toContain(
      "dom_received",
    );
    expect(receipts.mock.calls.map(([event]) => event)).toContain(
      "receipt_missing",
    );
  },
);
