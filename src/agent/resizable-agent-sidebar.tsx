import { AgentRuntimeUnavailable } from "../components/UserFacingAgent/AgentRuntimeUnavailable/AgentRuntimeUnavailable";
import { MobileAgentLauncher } from "../components/UserFacingAgent/MobileAgentLauncher";
import {
  lazy,
  Suspense,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";
import { Group, Panel, Separator } from "react-resizable-panels";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import {
  agentReconnectRequested,
} from "../features/agent/agent-slice";
import {
  selectAgentNeedsAttention,
  selectAgentRuntimeAvailable,
} from "../features/agent/agent-selectors";
const LazyUserFacingAgent = lazy(async () => {
  const module = await import("../components/UserFacingAgent");
  return { default: module.UserFacingAgent };
});

const DEFAULT_WIDTH = 320;
const MIN_WIDTH = 280;
const MAX_WIDTH = "75%";
const MAX_WIDTH_PERCENTAGE = 75;
const MOBILE_MEDIA_QUERY = "(max-width: 760px)";

const panelStyle: CSSProperties = {
  minHeight: 0,
  minWidth: 0,
};

const separatorStyle: CSSProperties = {
  background: "var(--border)",
  cursor: "col-resize",
  minWidth: 14,
  touchAction: "none",
};

type ResizableAgentSidebarProps = {
  children: ReactNode;
  onOpenAssistant: () => void;
};

export function ResizableAgentSidebar({
  children,
  onOpenAssistant,
}: ResizableAgentSidebarProps) {
  const dispatch = useAppDispatch();
  const agentRuntimeAvailable = useAppSelector(selectAgentRuntimeAvailable);
  const tokenError = useAppSelector(selectAgentNeedsAttention);
  const isMobile = useIsMobileViewport();

  if (!agentRuntimeAvailable && !tokenError) return <>{children}</>;
  if (!agentRuntimeAvailable) {
    return (
      <Group
        className="agent-sidebar-group"
        orientation="horizontal"
        style={groupStyle(isMobile)}
      >
        <Panel
          defaultSize={DEFAULT_WIDTH}
          id="agent-sidebar"
          minSize={MIN_WIDTH}
          style={panelStyle}
        >
          <aside className="agent-sidebar">
            <AgentRuntimeUnavailable
              onReconnect={() => dispatch(agentReconnectRequested())}
            />
          </aside>
        </Panel>
        <Separator
          className="agent-sidebar-resize-handle"
          id="agent-sidebar-resize-handle"
          style={separatorStyle}
        />
        <Panel id="agent-content" style={panelStyle}>
          {children}
        </Panel>
      </Group>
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
      style={groupStyle(isMobile)}
    >
      <Panel
        defaultSize={DEFAULT_WIDTH}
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
      <Separator
        className="agent-sidebar-resize-handle"
        id="agent-sidebar-resize-handle"
        style={separatorStyle}
      />
      <Panel id="agent-content" style={panelStyle}>
        {children}
      </Panel>
    </Group>
  );
}

function useIsMobileViewport() {
  return useSyncExternalStore(
    (notify) => {
      const media = window.matchMedia(MOBILE_MEDIA_QUERY);
      media.addEventListener("change", notify);
      return () => media.removeEventListener("change", notify);
    },
    () => window.matchMedia(MOBILE_MEDIA_QUERY).matches,
    () => false,
  );
}

function groupStyle(isMobile: boolean): CSSProperties {
  return {
    gridColumn: "1 / -1",
    gridRow: isMobile ? "2 / 4" : "2 / 3",
    minHeight: 0,
    minWidth: 0,
    width: "100%",
  };
}
