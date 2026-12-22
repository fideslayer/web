import { useAgent, UseAgentUpdate } from "@copilotkit/react-core/v2";
import type { ReactNode } from "react";
import { DynamicDashboardGrid } from "./DynamicDashboardGrid";
import { readDashboard } from "./state/dashboard-state";
import { useSelectedSystemContext } from "./selected-system/use-selected-system-context";

/** The agent owns the layout; the host renders its checkpoint projection only. */
export function AgentDashboardGrid({ children }: { children: ReactNode }) {
  const { agent, isReady } = useAgent({
    agentId: "default",
    updates: [UseAgentUpdate.OnStateChanged, UseAgentUpdate.OnRunStatusChanged],
  });
  useSelectedSystemContext();
  return (
    <DynamicDashboardGrid blocks={isReady ? readDashboard(agent.state) : []}>
      {children}
    </DynamicDashboardGrid>
  );
}
