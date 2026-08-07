import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { UserFacingAgent } from "./user-facing-agent";

/* eslint-disable i18next/no-literal-string */

const DEFAULT_WIDTH = 320;
const MIN_WIDTH = 280;
const MAX_WIDTH_RATIO = 0.75;

type ResizableAgentSidebarProps = {
  width: number;
  onWidthChange: (width: number) => void;
  onOpenAssistant: () => void;
};

export function ResizableAgentSidebar({ width, onWidthChange, onOpenAssistant }: ResizableAgentSidebarProps) {
  const [isDragging, setIsDragging] = useState(false);
  const draggingRef = useRef(false);
  const maxWidth = () => Math.floor(window.innerWidth * MAX_WIDTH_RATIO);

  const resize = (clientX: number) => {
    if (clientX >= maxWidth()) {
      onOpenAssistant();
      setIsDragging(false);
      return;
    }
    onWidthChange(Math.max(MIN_WIDTH, Math.min(clientX, maxWidth())));
  };

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    draggingRef.current = true;
    setIsDragging(true);
  };

  const handlePointerUp = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    draggingRef.current = false;
    setIsDragging(false);
  };

  return (
    <aside className={`agent-sidebar ${isDragging ? "agent-sidebar--resizing" : ""}`} style={{ position: "relative" }}>
      <UserFacingAgent />
      <button
        aria-label="Resize agent panel"
        aria-valuemax={Math.floor(window.innerWidth * MAX_WIDTH_RATIO)}
        aria-valuemin={MIN_WIDTH}
        aria-valuenow={width}
        className="agent-sidebar-resize-handle"
        onDoubleClick={() => onWidthChange(DEFAULT_WIDTH)}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") resize(width + 24);
          if (event.key === "ArrowLeft") onWidthChange(Math.max(MIN_WIDTH, width - 24));
          if (event.key === "End") onOpenAssistant();
        }}
        onPointerCancel={handlePointerUp}
        onPointerDown={handlePointerDown}
        onPointerMove={(event) => {
          if (draggingRef.current) resize(event.clientX);
        }}
        onPointerUp={handlePointerUp}
        role="separator"
        style={handleStyle}
        type="button"
      >
        <span aria-hidden="true" style={handleIndicatorStyle} />
      </button>
    </aside>
  );
}

/* eslint-enable i18next/no-literal-string */

const handleStyle: CSSProperties = {
  alignItems: "center",
  background: "transparent",
  border: 0,
  cursor: "col-resize",
  display: window.innerWidth <= 760 ? "none" : "flex",
  height: "100%",
  justifyContent: "center",
  padding: 0,
  position: "absolute",
  right: 0,
  top: 0,
  touchAction: "none",
  width: 14,
  zIndex: 3,
};

const handleIndicatorStyle: CSSProperties = {
  background: "var(--border)",
  borderRadius: 999,
  height: 48,
  width: 3,
};
