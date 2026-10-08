import { APP_PATHS } from "../../app/paths";
import { SystemOverviewCard } from "./SystemOverviewCard";
import { systemDashboardPath } from "./systemDashboardPath";
import { systemSetupAction } from "./systemSetupAction";
import type { SystemOverviewCard as SystemOverviewCardData } from "./systemOverviewTypes";

type SystemOverviewCardGridProps = {
  cards: SystemOverviewCardData[];
  listLabel: string;
  manageLabel: string;
  onSelectSystem: (systemId: string) => void;
  workspaceName: string | null;
};

export function SystemOverviewCardGrid({
  cards,
  listLabel,
  manageLabel,
  onSelectSystem,
  workspaceName,
}: SystemOverviewCardGridProps) {
  return (
    <div className="system-card-grid" aria-label={listLabel}>
      {cards.map((card) => {
        const setupAction = systemSetupAction(card);
        const setupPath = setupPathFor(workspaceName, card.id, setupAction);

        return (
          <SystemOverviewCard
            card={card}
            key={card.id}
            manageLabel={manageLabel}
            onSelectSystem={onSelectSystem}
            setupAction={setupAction}
            setupPath={setupPath}
            systemPath={systemDashboardPath(workspaceName, card.id)}
            systemSettingsPath={
              workspaceName
                ? APP_PATHS.workspaceSystemSettings(workspaceName, card.id)
                : APP_PATHS.systemSettings(card.id)
            }
          />
        );
      })}
    </div>
  );
}

function setupPathFor(
  workspaceName: string | null,
  systemId: string,
  setupAction: ReturnType<typeof systemSetupAction>,
) {
  if (setupAction === "flow") {
    return workspaceName
      ? APP_PATHS.workspaceSystemFlows(workspaceName, systemId)
      : APP_PATHS.systemFlows(systemId);
  }
  if (setupAction === "environment") {
    return workspaceName
      ? APP_PATHS.workspaceSystemEnvironments(workspaceName, systemId)
      : APP_PATHS.systemEnvironments(systemId);
  }
  if (setupAction === "report") {
    return workspaceName
      ? APP_PATHS.workspaceSystemReports(workspaceName, systemId)
      : APP_PATHS.systemReports(systemId);
  }
  return workspaceName
    ? APP_PATHS.workspaceSystemRuns(workspaceName, systemId)
    : APP_PATHS.systemRuns(systemId);
}
