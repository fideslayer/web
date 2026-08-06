import { CopilotChat } from "@copilotkit/react-core/v2";
import "@copilotkit/react-core/v2/styles.css";

export function UserFacingAgent() {
  return (
    <section className="user-facing-agent">
      <header className="user-facing-agent-header">
        {/* eslint-disable-next-line i18next/no-literal-string */}
        <p className="eyebrow">FidesLayer agent</p>
        {/* eslint-disable-next-line i18next/no-literal-string */}
        <h2>How can I help?</h2>
        {/* eslint-disable-next-line i18next/no-literal-string */}
        <p>Ask about your systems, flows, runs, and evidence.</p>
      </header>
      <div className="user-facing-agent-chat">
        <CopilotChat agentId="default" />
      </div>
    </section>
  );
}
