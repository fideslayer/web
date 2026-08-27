import { Link } from "react-router-dom";
import { useWorkspaceContext } from "../../auth/workspace-context";
import { workspaceUrlSegment } from "../../auth/workspace-url";
import { APP_PATHS } from "../../app/paths";
import { useTranslation } from "../../i18n";
import { SystemOverviewCard } from "./SystemOverviewCard";
import { systemSetupAction } from "./systemSetupAction";
import type { SystemOverviewCard as SystemOverviewCardData } from "./systemOverviewTypes";
import "./system-overview-dashboard.css";

interface SystemOverviewDashboardProps {
  cards: SystemOverviewCardData[];
  onSelectSystem: (systemId: string) => void;
}

export function SystemOverviewDashboard({
  cards,
  onSelectSystem,
}: SystemOverviewDashboardProps) {
  const { selectedWorkspaceId, workspaces } = useWorkspaceContext();
  const selectedWorkspace = workspaces.find(
    ({ id }) => id === selectedWorkspaceId,
  );
  const newSystemPath = selectedWorkspace
    ? APP_PATHS.newSystem(workspaceUrlSegment(selectedWorkspace.name))
    : APP_PATHS.home;
  const workspaceName = selectedWorkspace
    ? workspaceUrlSegment(selectedWorkspace.name)
    : null;
  const { t } = useTranslation();
  const totalEnvironmentCount = cards.reduce(
    (total, card) => total + card.environmentCount,
    0,
  );
  const totalFlowCount = cards.reduce(
    (total, card) => total + card.flowCount,
    0,
  );
  const setupNeededCount = cards.filter(
    (card) => card.environmentCount === 0 || card.flowCount === 0,
  ).length;

  return (
    <section
      className="workspace-home systems-overview"
      aria-labelledby="workspace-home-title"
    >
      <div className="systems-overview-hero">
        <div>
          <p className="eyebrow">{t("ui.systemsOverview.eyebrow")}</p>
          <h2 id="workspace-home-title">{t("ui.systemsOverview.title")}</h2>
          <p className="muted">{t("ui.systemsOverview.description")}</p>
        </div>
        <Link className="new-flow-link" to={newSystemPath}>
          {t("ui.systemsOverview.create")}
        </Link>
      </div>
      <div
        className="systems-overview-stats"
        aria-label={t("ui.systemsOverview.summary")}
      >
        <article>
          <span className="summary-label">
            {t("ui.systemsOverview.systems")}
          </span>
          <strong>{cards.length}</strong>
          <span className="muted">
            {t("ui.systemsOverview.productBoundaries")}
          </span>
        </article>
        <article>
          <span className="summary-label">
            {t("ui.systemsOverview.environments")}
          </span>
          <strong>{totalEnvironmentCount}</strong>
          <span className="muted">
            {t("ui.systemsOverview.runnableTargets")}
          </span>
        </article>
        <article>
          <span className="summary-label">{t("ui.systemsOverview.flows")}</span>
          <strong>{totalFlowCount}</strong>
          <span className="muted">{t("ui.systemsOverview.scopedChecks")}</span>
        </article>
        <article>
          <span className="summary-label">
            {t("ui.systemsOverview.needsSetup")}
          </span>
          <strong>{setupNeededCount}</strong>
          <span className="muted">{t("ui.systemsOverview.missingSetup")}</span>
        </article>
      </div>
      {cards.length > 0 ? (
        <div
          className="system-card-grid"
          aria-label={t("ui.systemsOverview.list")}
        >
          {cards.map((card) => {
            const setupAction = systemSetupAction(card);
            const setupPath =
              setupAction === "flow"
                ? workspaceName
                  ? APP_PATHS.workspaceSystemFlows(workspaceName, card.id)
                  : APP_PATHS.systemFlows(card.id)
                : workspaceName
                  ? APP_PATHS.workspaceSystemEnvironments(
                      workspaceName,
                      card.id,
                    )
                  : APP_PATHS.systemEnvironments(card.id);

            return (
              // screenshot-policy: nonvisual-navigation-rewire
              <SystemOverviewCard
                card={card}
                key={card.id}
                manageLabel={t("ui.systemsOverview.manageDisable")}
                setupAction={setupAction}
                setupPath={setupPath}
                systemSettingsPath={
                  workspaceName
                    ? APP_PATHS.workspaceSystemSettings(workspaceName, card.id)
                    : APP_PATHS.systemEnvironments(card.id)
                }
                systemPath={
                  workspaceName
                    ? APP_PATHS.workspaceSystemRuns(workspaceName, card.id)
                    : APP_PATHS.systemRuns(card.id)
                }
                onSelectSystem={onSelectSystem}
              />
            );
          })}
        </div>
      ) : (
        <div className="empty-state-card systems-empty-state">
          <h3>{t("ui.systemsOverview.emptyTitle")}</h3>
          <p className="muted">{t("ui.systemsOverview.emptyDescription")}</p>
        </div>
      )}
    </section>
  );
}
