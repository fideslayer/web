/* eslint-disable i18next/no-literal-string */
import { Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { AgentSuggestedPrompts } from "./AgentSuggestedPrompts";

export function UserFacingAgentShell({ children }: { children: ReactNode }) {
  return (
    <section className="user-facing-agent" aria-labelledby="user-facing-agent-title">
      <header className="user-facing-agent-header">
        <div className="user-facing-agent-identity">
          <div className="user-facing-agent-mark" aria-hidden="true"><Sparkles size={18} strokeWidth={2.1} /></div>
          <div>
            <p className="eyebrow">Workspace copilot</p>
            <h2 id="user-facing-agent-title">FidesLayer agent</h2>
          </div>
          <span className="user-facing-agent-status" role="status" aria-label="Agent ready">
            <span className="user-facing-agent-status-dot" aria-hidden="true" />
          </span>
        </div>
        <p className="user-facing-agent-description">Ask about systems, flows, runs, and evidence.</p>
      </header>
      <div className="user-facing-agent-chat">
        <AgentSuggestedPrompts />
        {children}
      </div>
    </section>
  );
}
