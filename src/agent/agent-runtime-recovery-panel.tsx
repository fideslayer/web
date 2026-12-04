import type { ReactNode } from "react";
import type { AgentConnectionStatus } from "../features/agent/agent-types";
import { AgentRuntimeUnavailable } from "../components/UserFacingAgent/AgentRuntimeUnavailable/AgentRuntimeUnavailable";
import { AgentSidebarLayout } from "./agent-sidebar-layout";

const DEFAULT_WIDTH = 320;

type AgentRuntimeRecoveryPanelProps = {
  children: ReactNode;
  hasPrimaryNavigation: boolean;
  isMobile: boolean;
  onReconnect: () => void;
  status: AgentConnectionStatus;
};

export function AgentRuntimeRecoveryPanel({
  children,
  hasPrimaryNavigation,
  isMobile,
  onReconnect,
  status,
}: AgentRuntimeRecoveryPanelProps) {
  return (
    <AgentSidebarLayout
      agent={
        <AgentRuntimeUnavailable onReconnect={onReconnect} status={status} />
      }
      defaultSize={DEFAULT_WIDTH}
      hasPrimaryNavigation={hasPrimaryNavigation}
      isMobile={isMobile}
    >
      {children}
    </AgentSidebarLayout>
  );
}
