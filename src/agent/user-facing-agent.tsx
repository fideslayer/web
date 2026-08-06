import { CopilotChat } from "@copilotkit/react-core/v2";
import "@copilotkit/react-core/v2/styles.css";

/* eslint-disable i18next/no-literal-string */
const screenshotMode = import.meta.env.VITE_SCREENSHOT_MODE === "true";

export function UserFacingAgent() {
  return (
    <section className="user-facing-agent" aria-labelledby="user-facing-agent-title">
      <header className="user-facing-agent-header">
        <div className="user-facing-agent-identity">
          <div className="user-facing-agent-mark" aria-hidden="true">✦</div>
          <div>
            <p className="eyebrow">Workspace copilot</p>
            <h2 id="user-facing-agent-title">FidesLayer agent</h2>
          </div>
          <span className="user-facing-agent-status" aria-label="Agent ready">
            <span className="user-facing-agent-status-dot" aria-hidden="true" />
          </span>
        </div>
        <p className="user-facing-agent-description">Ask about systems, flows, runs, and evidence.</p>
      </header>
      <div className="user-facing-agent-chat">
        {screenshotMode ? (
          <p className="muted">Interactive agent omitted from deterministic screenshot fixtures.</p>
        ) : (
          <CopilotChat agentId="default" />
        )}
      </div>
    </section>
  );
}

/* eslint-enable i18next/no-literal-string */
