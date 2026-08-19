/* eslint-disable i18next/no-literal-string */

import { Badge } from "@mantine/core";
import { Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { AgentSuggestedPrompts } from "./AgentSuggestedPrompts";
import "./agent-surface.css";

export function UserFacingAgentShell({
  children,
  status = "Ready",
}: {
  children: ReactNode;
  status?: ReactNode;
}) {
  return (
    <section
      className="user-facing-agent"
      aria-labelledby="user-facing-agent-title"
    >
      <header className="user-facing-agent-header">
        <div className="user-facing-agent-identity">
          <div className="user-facing-agent-mark" aria-hidden="true">
            <Sparkles size={18} strokeWidth={2.1} />
          </div>
          <div>
            <p className="user-facing-agent-kicker">Workspace copilot</p>
            <h2 id="user-facing-agent-title">FidesLayer agent</h2>
          </div>
          <Badge
            className="user-facing-agent-status"
            color="green"
            size="sm"
            variant="light"
          >
            <span className="user-facing-agent-status-dot" aria-hidden="true" />
            {status}
          </Badge>
        </div>
      </header>
      <div className="user-facing-agent-chat">
        <AgentSuggestedPrompts />
        {children}
      </div>
    </section>
  );
}
