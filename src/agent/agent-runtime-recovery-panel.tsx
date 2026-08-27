import type { CSSProperties, ReactNode } from "react";
import { Group, Panel, Separator } from "react-resizable-panels";
import type { AgentConnectionStatus } from "../features/agent/agent-types";
import { AgentRuntimeUnavailable } from "../components/UserFacingAgent/AgentRuntimeUnavailable/AgentRuntimeUnavailable";

const DEFAULT_WIDTH = 320;
const MIN_WIDTH = 280;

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

type AgentRuntimeRecoveryPanelProps = {
  children: ReactNode;
  isMobile: boolean;
  onReconnect: () => void;
  status: AgentConnectionStatus;
};

export function AgentRuntimeRecoveryPanel({
  children,
  isMobile,
  onReconnect,
  status,
}: AgentRuntimeRecoveryPanelProps) {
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
          <AgentRuntimeUnavailable onReconnect={onReconnect} status={status} />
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

function groupStyle(isMobile: boolean): CSSProperties {
  return {
    gridColumn: "1 / -1",
    gridRow: isMobile ? "2 / 4" : "2 / 3",
    minHeight: 0,
    minWidth: 0,
    width: "100%",
  };
}
