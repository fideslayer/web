"use client";

import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import type { StageRenderContext } from "spatial-plugin-grid";
import { bindDashboardAgentScroll } from "./bind-dashboard-agent-scroll";

/** Adapt the legacy stage gestures to the embedded SDK's real scroll owner. */
export function DashboardAgentScrollGuard({
  children,
  context,
}: {
  children: ReactNode;
  context: StageRenderContext;
}) {
  const boundary = useRef<HTMLDivElement>(null);
  const state = useRef(context);
  useLayoutEffect(() => {
    state.current = context;
  });
  useEffect(() => {
    const stage = boundary.current?.closest(".spg-stage-content");
    if (!(stage instanceof HTMLElement)) return;
    return bindDashboardAgentScroll(stage, () => state.current);
  }, []);
  return (
    <div ref={boundary} className="dashboard-agent-scroll-guard">
      {children}
    </div>
  );
}
