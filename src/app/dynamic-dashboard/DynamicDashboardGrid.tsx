"use client";

import type { ReactNode } from "react";
import {
  AgentWorkspace,
  type GroupedPluginDefinition,
  type LayoutTakeoverOptions,
} from "spatial-plugin-grid";
import "spatial-plugin-grid/styles.css";
import { useTranslation } from "../../i18n";
import "./dynamic-dashboard-grid.css";

import { createClockPlugin } from "./plugins/clock/create-clock-plugin";
import { createFourActionsPlugin } from "./plugins/four-actions/create-four-actions-plugin";
import { createWorkspaceSystemsPlugin } from "./plugins/workspace-systems/create-workspace-systems-plugin";
import { useDashboardViewport } from "./use-dashboard-viewport";
import type { DashboardBlock } from "./dashboard-state";
import { DashboardAgentScrollGuard } from "./dashboard-agent-scroll-guard";

export function DynamicDashboardGrid({
  children,
  blocks = [],
  takeover,
}: {
  children: ReactNode;
  blocks?: readonly DashboardBlock[];
  takeover?: LayoutTakeoverOptions;
}) {
  const { t, locale } = useTranslation();
  const viewport = useDashboardViewport();
  const plugins: GroupedPluginDefinition[] = blocks.map((block) =>
    block.type === "clock"
      ? createClockPlugin(block, t)
      : block.type === "four-actions"
        ? createFourActionsPlugin(block)
        : createWorkspaceSystemsPlugin(block, t),
  );
  return (
    <section
      ref={viewport}
      className="dashboard-viewport"
      data-takeover={takeover?.open || undefined}
      aria-label={t("app.layout.dynamicDashboard")}
      tabIndex={0}
    >
      <AgentWorkspace
        className="dynamic-dashboard-grid"
        dir={locale === "he" ? "rtl" : "ltr"}
        preset={{
          name: t("app.layout.dynamicDashboard"),
          navbarHeight: 0,
          gap: 12,
          padding: 0,
        }}
        plugins={plugins}
        takeover={takeover}
        // The agent owns its transcript and anchored input. The composer slot is
        // outside the legacy faded log, so it never nests or dims the real chat.
        // The guard stops downward gestures inside the real transcript from
        // reaching the stage's own collapse check, which otherwise watches the
        // hidden, empty legacy log instead of the SDK's actual scroll bottom.
        mainStage={{
          title: t("app.layout.dynamicDashboard"),
          transcript: [],
          composer: (context): ReactNode => (
            <DashboardAgentScrollGuard context={context}>
              {children}
            </DashboardAgentScrollGuard>
          ),
        }}
      />
    </section>
  );
}
