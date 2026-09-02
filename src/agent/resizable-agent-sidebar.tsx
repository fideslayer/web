import { MobileAgentLauncher } from "../components/UserFacingAgent/MobileAgentLauncher";
import {
  lazy,
  Suspense,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";
import { Group, Panel, Separator } from "react-resizable-panels";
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

const MIN_WIDTH = 280;
const MAX_WIDTH = "75%";
const MAX_WIDTH_PERCENTAGE = 75;

const panelStyle: CSSProperties = {
  minHeight: 0,
  minWidth: 0,
};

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
      <>
        <aside className="agent-sidebar">
          <MobileAgentLauncher onOpen={onOpenAssistant} />
        </aside>
        {children}
      </>
    );
  }

  return (
    <Group
      className="agent-sidebar-group"
      onLayoutChange={handleLayoutChange}
      orientation="horizontal"
      style={groupStyle(isMobile, hasPrimaryNavigation)}
    >
      <Panel id="agent-content" style={panelStyle}>
        {children}
      </Panel>
      <Separator
        className="agent-sidebar-resize-handle"
        id="agent-sidebar-resize-handle"
        style={{
          background: "var(--border)",
          cursor: "col-resize",
          minWidth: 14,
          touchAction: "none",
        }}
      />
      <Panel
        defaultSize={320}
        id="agent-sidebar"
        maxSize={MAX_WIDTH}
        minSize={MIN_WIDTH}
        style={panelStyle}
      >
        <aside className="agent-sidebar">
          <Suspense fallback={null}>
            <LazyUserFacingAgent />
          </Suspense>
        </aside>
      </Panel>
    </Group>
  );
}

function useIsMobileViewport() {
  return useSyncExternalStore(
    (notify) => {
      const media = window.matchMedia("(max-width: 760px)");
      media.addEventListener("change", notify);
      return () => media.removeEventListener("change", notify);
    },
    () => window.matchMedia("(max-width: 760px)").matches,
    () => false,
  );
}

function groupStyle(
  isMobile: boolean,
  hasPrimaryNavigation: boolean,
): CSSProperties {
  return {
    gridColumn: "1 / -1",
    gridRow: isMobile
      ? hasPrimaryNavigation
        ? "3 / 5"
        : "2 / 4"
      : hasPrimaryNavigation
        ? "3 / 4"
        : "2 / 3",
    minHeight: 0,
    minWidth: 0,
    width: "100%",
  };
}
