/* eslint-disable i18next/no-literal-string */
import { Send } from "lucide-react";

export function AgentScreenshotFixture() {
  return (
    <div
      className="agent-screenshot-fixture"
      aria-label="Agent chat screenshot fixture"
    >
      <div className="agent-screenshot-messages">
        <div className="agent-screenshot-message agent-screenshot-message-user">
          Where are my active Systems?
        </div>
        <div
          className="agent-screenshot-message agent-screenshot-message-agent"
          data-testid="copilot-assistant-message"
        >
          I can help you find Systems, Flows, Runs, and Evidence from this
          workspace.
        </div>
      </div>
      <div className="agent-screenshot-composer">
        <span>Ask the FidesLayer agent…</span>
        <button type="button" aria-label="Send message">
          <Send aria-hidden="true" size={15} strokeWidth={2.2} />
        </button>
      </div>
    </div>
  );
}
