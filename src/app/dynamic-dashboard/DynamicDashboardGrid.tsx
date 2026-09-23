"use client";

import type { ReactNode } from "react";
import { SpatialPluginGrid, type PluginDefinition } from "spatial-plugin-grid";
import "spatial-plugin-grid/styles.css";
import { useTranslation } from "../../i18n";
import "./dynamic-dashboard-grid.css";

import { createClockPlugin } from "./plugins/clock/create-clock-plugin";
import { createQuickActionsPlugin } from "./plugins";
import { createWorkspaceSystemsPlugin } from "./plugins/workspace-systems/create-workspace-systems-plugin";
import { useDashboardViewport } from "./use-dashboard-viewport";
import type { DashboardBlock } from "./dashboard-state";

export function DynamicDashboardGrid({
  children,
  blocks = [],
}: {
  children: ReactNode;
  blocks?: readonly DashboardBlock[];
}) {
  const { t, locale } = useTranslation();
  const viewport = useDashboardViewport();
  const plugins: PluginDefinition[] = blocks.map((block) =>
    block.type === "clock"
      ? createClockPlugin(block, t)
      : block.type === "quick-actions"
        ? createQuickActionsPlugin(block, t)
        : createWorkspaceSystemsPlugin(block, t),
  );
  return (
    <section
      ref={viewport}
      className="dashboard-viewport"
      aria-label={t("app.layout.dynamicDashboard")}
      tabIndex={0}
    >
      <SpatialPluginGrid
        className="dynamic-dashboard-grid"
        dir={locale === "he" ? "rtl" : "ltr"}
        preset={{
          name: t("app.layout.dynamicDashboard"),
          navbarHeight: 0,
          gap: 12,
          padding: 0,
        }}
        plugins={plugins}
        // The agent owns its transcript and anchored input. The composer slot is
        // outside the legacy faded log, so it never nests or dims the real chat.
        mainStage={{
          title: t("app.layout.dynamicDashboard"),
          transcript: [],
          composer: children,
        }}
      />
    </section>
  );
}
