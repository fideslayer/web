import type { ReactNode } from "react";
import type { PluginDefinition } from "spatial-plugin-grid";
import type { useTranslation } from "../../../../i18n";
import type { WorkspaceSystemsDashboardBlock } from "../../dashboard-state";
import { WorkspaceSystems } from "./WorkspaceSystems";

export function createWorkspaceSystemsPlugin(
  block: WorkspaceSystemsDashboardBlock,
  t: ReturnType<typeof useTranslation>["t"],
): PluginDefinition {
  return {
    id: block.id,
    title: t("app.dashboard.workspaceSystems"),
    home: block.home,
    allowedSizes: ["1x1"],
    render: (): ReactNode => <WorkspaceSystems />,
  };
}
