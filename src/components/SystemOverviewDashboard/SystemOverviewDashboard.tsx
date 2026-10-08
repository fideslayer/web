import { useWorkspaceContext } from "../../auth/workspace-context";
import { workspaceUrlSegment } from "../../auth/workspace-url";
import { APP_PATHS } from "../../app/paths";
import { useTranslation } from "../../i18n";
import { SystemOverviewDashboardContent } from "./SystemOverviewDashboardContent";
import type { SystemOverviewCard } from "./systemOverviewTypes";
import "./system-overview-dashboard.css";

interface SystemOverviewDashboardProps {
  cards: SystemOverviewCard[];
  onSelectSystem: (systemId: string) => void;
}

export function SystemOverviewDashboard({
  cards,
  onSelectSystem,
}: SystemOverviewDashboardProps) {
  const { selectedWorkspaceId, workspaces } = useWorkspaceContext();
  const { t } = useTranslation();
  const selectedWorkspace = workspaces.find(
    ({ id }) => id === selectedWorkspaceId,
  );
  const workspaceName = selectedWorkspace
    ? workspaceUrlSegment(selectedWorkspace.name)
    : null;
  const newSystemPath = selectedWorkspace
    ? APP_PATHS.newSystem(workspaceUrlSegment(selectedWorkspace.name))
    : APP_PATHS.home;

  return (
    <SystemOverviewDashboardContent
      cards={cards}
      eyebrow={t("ui.systemsOverview.eyebrow")}
      key={selectedWorkspaceId}
      manageLabel={t("ui.systemsOverview.manageDisable")}
      newSystemPath={newSystemPath}
      onSelectSystem={onSelectSystem}
      workspaceName={workspaceName}
    />
  );
}
