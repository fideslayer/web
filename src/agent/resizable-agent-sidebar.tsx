import { MobileAgentLayout } from "../components/UserFacingAgent/MobileAgentLauncher";
import { lazy, Suspense, useSyncExternalStore, type ReactNode } from "react";
import { AgentSidebarLayout } from "./agent-sidebar-layout";
import { AgentRuntimeRecoveryPanel } from "./agent-runtime-recovery-panel";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { screenshotMode } from "../env";
import { agentReconnectRequested } from "../features/agent/agent-slice";
import {
  selectAgentNeedsAttention,
  selectAgentRuntimeAvailable,
  selectAgentStatus,
} from "../features/agent/agent-selectors";
const LazyUserFacingAgent = lazy(async () => {
  const module = await import("../components/UserFacingAgent");
  return { default: module.UserFacingAgent };
});

const MAX_WIDTH = "75%";
const MAX_WIDTH_PERCENTAGE = 75;

type ResizableAgentSidebarProps = {
  children: ReactNode;
  hasPrimaryNavigation?: boolean;
  onOpenAssistant: () => void;
};

export function ResizableAgentSidebar({
  children,
  hasPrimaryNavigation = false,
  onOpenAssistant,
}: ResizableAgentSidebarProps) {
  const dispatch = useAppDispatch();
  const agentRuntimeAvailable = useAppSelector(selectAgentRuntimeAvailable);
  const tokenError = useAppSelector(selectAgentNeedsAttention);
  const agentStatus = useAppSelector(selectAgentStatus);
  const isMobile = useIsMobileViewport();

  const showAgent = agentRuntimeAvailable || screenshotMode;
  const showRecoveryPanel = tokenError || agentStatus === "connecting";

  if (!showAgent && !showRecoveryPanel) return <>{children}</>;
  if (!showAgent && isMobile) {
    return (
      <MobileAgentLayout onOpen={onOpenAssistant}>{children}</MobileAgentLayout>
    );
  }
  if (!showAgent) {
    return (
      <AgentRuntimeRecoveryPanel
        isMobile={isMobile}
        hasPrimaryNavigation={hasPrimaryNavigation}
        onReconnect={() => dispatch(agentReconnectRequested())}
        status={agentStatus}
      >
        {children}
      </AgentRuntimeRecoveryPanel>
    );
  }

  const handleLayoutChange = (layout: Record<string, number>) => {
    if ((layout["agent-sidebar"] ?? 0) >= MAX_WIDTH_PERCENTAGE) {
      onOpenAssistant();
    }
  };

  if (isMobile) {
    return (
      <MobileAgentLayout onOpen={onOpenAssistant}>{children}</MobileAgentLayout>
    );
  }

  return (
    <AgentSidebarLayout
      agent={
        <Suspense fallback={null}>
          <LazyUserFacingAgent />
        </Suspense>
      }
      defaultSize={320}
      hasPrimaryNavigation={hasPrimaryNavigation}
      isMobile={isMobile}
      maxSize={MAX_WIDTH}
      onLayoutChange={handleLayoutChange}
    >
      {children}
    </AgentSidebarLayout>
  );
}

function useIsMobileViewport() {
  return useSyncExternalStore(
    (notify) => {
      const media = window.matchMedia(
        "(max-width: 760px), (max-height: 30rem)",
      );
      media.addEventListener("change", notify);
      return () => media.removeEventListener("change", notify);
    },
    () => window.matchMedia("(max-width: 760px), (max-height: 30rem)").matches,
    () => false,
  );
}
