/* eslint-disable i18next/no-literal-string */

import { NewThreadButton } from "./NewThreadButton";
import { AgentScreenshotFixture } from "./AgentScreenshotFixture";

export function AgentAssistantScreenshotPage() {
  return (
    <section className="agent-assistant-page">
      <p className="eyebrow">FidesLayer assistant</p>
      <div className="agent-assistant-title-row">
        <h2>Ask the FidesLayer agent</h2>
        <NewThreadButton onClick={() => {}} />
      </div>
      <p className="agent-assistant-description">
        Ask questions about FidesLayer. Product tools and MCP-backed actions
        will be enabled in a later phase.
      </p>
      <div className="agent-assistant-chat user-facing-agent-chat">
        <AgentScreenshotFixture />
      </div>
    </section>
  );
}
