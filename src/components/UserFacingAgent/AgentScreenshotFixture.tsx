/* eslint-disable i18next/no-literal-string */

import { ActionIcon } from "@mantine/core";
import { Send } from "lucide-react";

export function AgentScreenshotFixture() {
  return (
    <div
      className="agent-screenshot-fixture"
      aria-label="Agent chat screenshot fixture"
    >
      <div
        className="agent-screenshot-messages"
        role="region"
        aria-label="Conversation history"
        tabIndex={0}
      >
        <div className="agent-screenshot-message agent-screenshot-message-user">
          <span className="agent-screenshot-label">You</span>
          Where are my active Systems?
        </div>
        <div
          className="agent-screenshot-message agent-screenshot-message-agent"
          data-testid="copilot-assistant-message"
        >
          <span className="agent-screenshot-label">Agent</span>I can help you
          find Systems, Flows, Runs, and Evidence from this workspace.
        </div>
      </div>
      <div className="agent-screenshot-composer">
        <span>Ask the FidesLayer agent…</span>
        <ActionIcon
          aria-label="Send message"
          radius={0}
          size="sm"
          variant="filled"
        >
          <Send aria-hidden="true" size={15} strokeWidth={2.2} />
        </ActionIcon>
      </div>
    </div>
  );
}
