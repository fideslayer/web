import type { ReactNode } from "react";
import { sizesFor, type GroupedPluginDefinition } from "spatial-plugin-grid";
import type { useTranslation } from "../../../../i18n";
import type { WorkspaceSystemsDashboardBlock } from "../../state/dashboard-state";
import { WorkspaceSystems } from "./WorkspaceSystems";

export function createWorkspaceSystemsPlugin(
  block: WorkspaceSystemsDashboardBlock,
  t: ReturnType<typeof useTranslation>["t"],
): GroupedPluginDefinition {
  return {
    id: block.id,
    title: t("app.dashboard.workspaceSystems"),
    home: block.home,
    allowedSizes: sizesFor(block.home).filter(
      (size) => size === "1x1" || size === "1x2",
    ),
    render: ({ size }): ReactNode => (
      <WorkspaceSystems compact={size === "1x1"} />
    ),
  };
}
