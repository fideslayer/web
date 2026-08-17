import { Link } from "react-router-dom";
import { useWorkspaceContext } from "../../auth/workspace-context";
import { workspaceUrlSegment } from "../../auth/workspace-url";
import { APP_PATHS } from "../../app/paths";
import { useTranslation } from "../../i18n";
import type { SystemOverviewCard } from "./systemOverviewTypes";
import "./system-overview-dashboard.css";
interface SystemOverviewDashboardProps {
  cards: SystemOverviewCard[];
  onSelectSystem: (systemId: string) => void;
  systemPath: (systemId: string) => string;
}

export function SystemOverviewDashboard({
  cards,
  onSelectSystem,
  systemPath,
}: SystemOverviewDashboardProps) {
  const { selectedWorkspaceId, workspaces } = useWorkspaceContext();
  const selectedWorkspace = workspaces.find(
    ({ id }) => id === selectedWorkspaceId,
  );
  const newSystemPath = selectedWorkspace
    ? APP_PATHS.newSystem(workspaceUrlSegment(selectedWorkspace.name))
    : APP_PATHS.home;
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
            const needsSetup =
              card.environmentCount === 0 || card.flowCount === 0;
            return (
              <article
                className="system-card-link system-overview-card"
                key={card.id}
              >
                <div className="system-overview-card-heading">
                  <span className="eyebrow">
                    {t("ui.systemsOverview.system")}
                  </span>
                  <span className={`status ${needsSetup ? "stopped" : "done"}`}>
                    {needsSetup
                      ? t("ui.systemsOverview.setupNeeded")
                      : t("ui.systemsOverview.active")}
                  </span>
                </div>
                <strong>{card.name}</strong>
                <dl className="system-overview-metrics">
                  <div>
                    <dt>{t("ui.systemsOverview.environments")}</dt>
                    <dd>{card.environmentCount}</dd>
                  </div>
                  <div>
                    <dt>{t("ui.systemsOverview.flows")}</dt>
                    <dd>{card.flowCount}</dd>
                  </div>
                </dl>
                <div className="system-overview-card-actions">
                  <Link
                    className="new-flow-link"
                    to={systemPath(card.id)}
                    onClick={() => onSelectSystem(card.id)}
                  >
                    {t("ui.systemsOverview.openDashboard")}
                  </Link>
                  <Link
                    className="settings-link" // screenshot-policy: nonvisual-query-rewire
                    to={APP_PATHS.environments}
                  >
                    {t("ui.systemsOverview.manageDisable")}
                  </Link>
                </div>
              </article>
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
