vi.mock("../browser-telemetry", { spy: true });
import { expect, test, vi } from "vitest";
import { I18nProvider } from "../../i18n";
import {
  CopilotKit,
  CopilotChat,
  CopilotChatView,
} from "@copilotkit/react-core/v2";
import { AgentChatView } from "../chat-views/AgentChatView";
import type { ComponentProps } from "react";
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
const serverB = "50000000-0000-4000-8000-000000000005";
function textRun(id: string, message: string) {
  send({ type: "RUN_STARTED", threadId, runId: id });
  send({ type: "TEXT_MESSAGE_START", messageId: message, role: "assistant" });
  send({ type: "TEXT_MESSAGE_CONTENT", messageId: message, delta: secret });
  send({ type: "TEXT_MESSAGE_END", messageId: message });
  send({ type: "RUN_FINISHED", threadId, runId: id });
}

test.each(["user-facing-agent-chat", "agent-assistant-chat"])(
  "SDK sequential replay retains A's pending receipt after B starts in %s",
  async (surface) => {
    const agent = makeAgent();
    let visible = false;
    const View = Object.assign(
      (props: ComponentProps<typeof CopilotChatView>) =>
        visible ? (
          <AgentChatView {...props} />
        ) : (
          <div data-hidden-chat="true" />
        ),
      CopilotChatView,
    );
    const render = () =>
      root.render(
        <I18nProvider initialLocale="en">
          <CopilotKit
            agents__unsafe_dev_only={{ default: agent }}
            showDevConsole={false}
          >
            <div className={surface}>
              <CopilotChat
                className={String(visible)}
                agentId="default"
                chatView={View}
                attachments={{ enabled: false }}
              />
            </div>
          </CopilotKit>
        </I18nProvider>,
      );
    render();
    await vi.waitFor(() =>
      expect(container.querySelector("[data-hidden-chat]")).not.toBeNull(),
    );
    observe(agent, { emit: receipts });
    agent.addMessage({ id: "submission", role: "user", content: secret });
    const running = agent.runAgent({ runId });
    await vi.waitFor(() => expect(requested).toBeDefined());
    textRun(serverA, messageId);
    send({ type: "RUN_STARTED", threadId, runId: serverB });
    await vi.waitFor(() =>
      expect(
        receipts.mock.calls.filter(([event]) => event === "started"),
      ).toHaveLength(2),
    );
    expect(
      agent.messages.filter((message) => message.role === "assistant"),
    ).toHaveLength(1);
    visible = true;
    render();
    await vi.waitFor(() =>
      expect(
        receipts.mock.calls.filter(([event]) => event === "dom_received"),
      ).toHaveLength(1),
    );
    expect(
      receipts.mock.calls.find(([event]) => event === "dom_received")?.[1]
        .runId,
    ).toBe(serverA);
    send({
      type: "TEXT_MESSAGE_START",
      messageId: "second-message",
      role: "assistant",
    });
    send({
      type: "TEXT_MESSAGE_CONTENT",
      messageId: "second-message",
      delta: secret,
    });
    send({ type: "TEXT_MESSAGE_END", messageId: "second-message" });
    send({ type: "RUN_FINISHED", threadId, runId: serverB });
    finishStream();
    await running;
    await vi.waitFor(() =>
      expect(
        receipts.mock.calls.filter(([event]) => event === "dom_received"),
      ).toHaveLength(2),
    );
    expect(
      agent.messages.filter((message) => message.role === "assistant"),
    ).toHaveLength(2);
    for (const id of [serverA, serverB]) {
      const events = receipts.mock.calls.filter(
        ([, fields]) => fields.runId === id,
      );
      expect(events.map(([event]) => event)).toEqual(
        expect.arrayContaining([
          "started",
          "first_content",
          "completed",
          "dom_received",
        ]),
      );
      expect(
        events.find(([event]) => event === "started")?.[1].content_count,
      ).toBe(0);
      expect(
        events.find(([event]) => event === "completed")?.[1].content_count,
      ).toBe(1);
    }
    expect(
      receipts.mock.calls.find(([event]) => event === "initialized")?.[1].runId,
    ).toBe(runId);
    expect(
      receipts.mock.calls.find(([event]) => event === "submitted")?.[1].runId,
    ).toBe(runId);
    expect(JSON.stringify(receipts.mock.calls)).not.toContain(secret);
  },
);
