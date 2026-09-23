import { useAgent, UseAgentUpdate } from "@copilotkit/react-core/v2";
import type { ReactNode } from "react";
import { DynamicDashboardGrid } from "./DynamicDashboardGrid";
import { readDashboard } from "./dashboard-state";
import {
  useCurrentWorkspaceContext,
  useSelectedSystemContext,
} from "./use-selected-system";

/** Only mount inside the live runtime provider; fixtures use the pure grid. */
export function AgentDashboardGrid({ children }: { children: ReactNode }) {
  const { agent, isReady } = useAgent({
    agentId: "default",
    updates: [UseAgentUpdate.OnStateChanged],
  });
  useSelectedSystemContext();
  useCurrentWorkspaceContext();
  return (
    <DynamicDashboardGrid blocks={isReady ? readDashboard(agent.state) : []}>
      {children}
    </DynamicDashboardGrid>
  );
}
