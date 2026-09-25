import { useAgent, UseAgentUpdate } from "@copilotkit/react-core/v2";
import type { ReactNode } from "react";
import { DynamicDashboardGrid } from "./DynamicDashboardGrid";
import { readDashboard } from "./dashboard-state";
import {
  useCurrentWorkspaceContext,
  useSelectedSystemContext,
} from "./use-selected-system";

/** The agent owns the layout; the host renders its checkpoint projection only. */
export function AgentDashboardGrid({ children }: { children: ReactNode }) {
  const { agent, isReady } = useAgent({
    agentId: "default",
    updates: [UseAgentUpdate.OnStateChanged, UseAgentUpdate.OnRunStatusChanged],
  });
  useSelectedSystemContext();
  useCurrentWorkspaceContext();
  return (
    <DynamicDashboardGrid blocks={isReady ? readDashboard(agent.state) : []}>
      {children}
    </DynamicDashboardGrid>
  );
}
