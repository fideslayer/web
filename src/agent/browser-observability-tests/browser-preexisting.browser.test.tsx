vi.mock("../browser-telemetry", { spy: true });
import { expect, test, vi } from "vitest";
import { I18nProvider } from "../../i18n";
import {
  CopilotKit,
  CopilotChat,
  CopilotChatView,
} from "@copilotkit/react-core/v2";
import type { ComponentProps } from "react";
import { AgentChatView } from "../chat-views/AgentChatView";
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
} from "./browser-observability-test-fixture";

test.each(
  ["user-facing-agent-chat", "agent-assistant-chat"].flatMap((surface) =>
    [false, true].map((commit) => ({ surface, commit })),
  ),
)(
  "preexisting same-ID owning DOM needs a new SDK commit: $surface, commit=$commit",
  async ({ surface, commit }) => {
    const agent = makeAgent();
    let frozen = true;
    const oldMessages = [
      {
        id: messageId,
        role: "assistant" as const,
        content: "previous response",
      },
    ];
    const View = Object.assign(
      (props: ComponentProps<typeof CopilotChatView>) => (
        <AgentChatView
          {...props}
          messages={frozen ? oldMessages : props.messages}
        />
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
                className={String(frozen)}
                agentId="default"
                chatView={View}
                attachments={{ enabled: false }}
              />
            </div>
          </CopilotKit>
        </I18nProvider>,
      );
    render();
    // The run's DOM baseline is fingerprinted at first content. Wait until the old message has
    // finished rendering, or a late first paint reads as a new SDK commit (dom_received).
    await vi.waitFor(() =>
      expect(
        container.querySelector("[data-message-id]")?.textContent,
      ).toContain("previous response"),
    );
    observe(agent, { emit: receipts, receiptMs: 300 });
    const running = agent.runAgent({ runId });
    await vi.waitFor(() => expect(requested).toBeDefined());
    send({ type: "RUN_STARTED", threadId, runId });
    send({ type: "TEXT_MESSAGE_START", messageId, role: "assistant" });
    send({ type: "TEXT_MESSAGE_CONTENT", messageId, delta: secret });
    send({ type: "TEXT_MESSAGE_END", messageId });
    send({ type: "RUN_FINISHED", threadId, runId });
    finishStream();
    await running;
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(receipts.mock.calls.map(([event]) => event)).not.toContain(
      "dom_received",
    );
    if (commit) {
      frozen = false;
      render();
    }
    await vi.waitFor(
      () =>
        expect(receipts.mock.calls.map(([event]) => event)).toContain(
          commit ? "dom_received" : "receipt_missing",
        ),
      // The 300 ms receipt timer can start late while the hook's other steps load the host.
      { timeout: 5000 },
    );
    expect(
      receipts.mock.calls.filter(([event]) => event === "dom_received"),
    ).toHaveLength(commit ? 1 : 0);
    expect(JSON.stringify(receipts.mock.calls)).not.toContain(secret);
  },
);
