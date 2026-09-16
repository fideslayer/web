/* eslint-disable i18next/no-literal-string */

import { Badge } from "@mantine/core";
import { NewThreadButton } from "./NewThreadButton";
import { Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { AgentSuggestedPrompts } from "./AgentSuggestedPrompts";
import "./agent-surface.css";

export function UserFacingAgentShell({
  children,
  status = "Ready",
  onNewThread,
  newThreadDisabled = false,
}: {
  children: ReactNode;
  status?: ReactNode;
  onNewThread?: () => void;
  newThreadDisabled?: boolean;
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
        {onNewThread ? (
          <NewThreadButton onClick={onNewThread} disabled={newThreadDisabled} />
        ) : null}
      </header>
      <div className="user-facing-agent-chat">
        <AgentSuggestedPrompts />
        {children}
      </div>
    </section>
  );
}
