import { CopilotChat } from "@copilotkit/react-core/v2";
import "@copilotkit/react-core/v2/styles.css";

export function AgentAssistantPage() {
  return (
    <section className="agent-assistant-page">
      {/* eslint-disable-next-line i18next/no-literal-string */}
      <p className="eyebrow">FidesLayer assistant</p>
      {/* eslint-disable-next-line i18next/no-literal-string */}
      <h2>Ask the FidesLayer agent</h2>
      {/* eslint-disable-next-line i18next/no-literal-string */}
      <p className="agent-assistant-description">
        Ask questions about FidesLayer. Product tools and MCP-backed actions will be enabled in a later phase.
      </p>
      <div className="agent-assistant-chat">
        <CopilotChat agentId="default" />
      </div>
    </section>
  );
}
