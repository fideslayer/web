import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { Group, Panel, Separator } from "react-resizable-panels";

const MIN_WIDTH = 280;

const panelStyle: CSSProperties = {
  minHeight: 0,
  minWidth: 0,
};

const separatorStyle: CSSProperties = {
  background: "var(--fl-color-border-default)",
  cursor: "col-resize",
  minWidth: 14,
  touchAction: "none",
};

type AgentSidebarLayoutProps = {
  agent: ReactNode;
  children: ReactNode;
  defaultSize: number;
  hasPrimaryNavigation: boolean;
  isMobile: boolean;
  maxSize?: ComponentProps<typeof Panel>["maxSize"];
  onLayoutChange?: (layout: Record<string, number>) => void;
};

export function AgentSidebarLayout({
  agent,
  children,
  defaultSize,
  hasPrimaryNavigation,
  isMobile,
  maxSize,
  onLayoutChange,
}: AgentSidebarLayoutProps) {
  return (
    <Group
      className="agent-sidebar-group"
      onLayoutChange={onLayoutChange}
      orientation="horizontal"
      style={groupStyle(isMobile, hasPrimaryNavigation)}
    >
      <Panel id="agent-content" style={panelStyle}>
        {children}
      </Panel>
      <Separator
        className="agent-sidebar-resize-handle"
        id="agent-sidebar-resize-handle"
        style={separatorStyle}
      />
      <Panel
        defaultSize={defaultSize}
        id="agent-sidebar"
        maxSize={maxSize}
        minSize={MIN_WIDTH}
        style={panelStyle}
      >
        <aside className="agent-sidebar">{agent}</aside>
      </Panel>
    </Group>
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
