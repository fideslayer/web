import Link from "next/link"; // screenshot-policy: nonvisual-navigation-rewire — native Next navigation; rendered content unchanged.
import { useMemo, useState } from "react";
import { useWorkspaceContext } from "../../auth/workspace-context";
import { workspaceUrlSegment } from "../../auth/workspace-url";
import { APP_PATHS } from "../../app/paths";
import { useTranslation } from "../../i18n";
import { SystemOverviewCard } from "./SystemOverviewCard";
import { systemDashboardPath } from "./systemDashboardPath";
import { systemSetupAction } from "./systemSetupAction";
import { SystemOverviewSearchControls } from "./SystemOverviewSearchControls";
import { SystemOverviewSummary } from "./SystemOverviewSummary";
import { filterSystemOverviewCards } from "./filterSystemOverviewCards";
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
  const [query, setQuery] = useState("");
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
  const filteredCards = useMemo(
    () => filterSystemOverviewCards(cards, query),
    [cards, query],
  );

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
        <Link className="new-flow-link" href={newSystemPath}>
          {t("ui.systemsOverview.create")}
        </Link>
      </div>
      <SystemOverviewSummary cards={cards} />
      {cards.length > 0 ? (
        <>
          <SystemOverviewSearchControls
            filteredCount={filteredCards.length}
            onQueryChange={setQuery}
            query={query}
            totalCount={cards.length}
          />
          {filteredCards.length > 0 ? (
            <div
              className="system-card-grid"
              aria-label={t("ui.systemsOverview.list")}
            >
              {filteredCards.map((card) => {
                const setupAction = systemSetupAction(card);
                const setupPath =
                  setupAction === "flow"
                    ? workspaceName
                      ? APP_PATHS.workspaceSystemFlows(workspaceName, card.id)
                      : APP_PATHS.systemFlows(card.id)
                    : setupAction === "environment"
                      ? workspaceName
                        ? APP_PATHS.workspaceSystemEnvironments(
                            workspaceName,
                            card.id,
                          )
                        : APP_PATHS.systemEnvironments(card.id)
                      : setupAction === "report"
                        ? workspaceName
                          ? APP_PATHS.workspaceSystemReports(
                              workspaceName,
                              card.id,
                            )
                          : APP_PATHS.systemReports(card.id)
                        : workspaceName
                          ? APP_PATHS.workspaceSystemRuns(
                              workspaceName,
                              card.id,
                            )
                          : APP_PATHS.systemRuns(card.id);

                return (
                  // screenshot-policy: nonvisual-navigation-rewire
                  <SystemOverviewCard
                    card={card}
                    key={card.id}
                    manageLabel={t("ui.systemsOverview.manageDisable")}
                    setupAction={setupAction}
                    setupPath={setupPath}
                    // screenshot-policy: nonvisual-navigation-rewire
                    systemSettingsPath={
                      workspaceName
                        ? APP_PATHS.workspaceSystemSettings(
                            workspaceName,
                            card.id,
                          )
                        : APP_PATHS.systemSettings(card.id)
                    }
                    // screenshot-policy: nonvisual-navigation-rewire
                    systemPath={systemDashboardPath(workspaceName, card.id)}
                    onSelectSystem={onSelectSystem}
                  />
                );
              })}
            </div>
          ) : null}
        </>
      ) : (
        <div className="empty-state-card systems-empty-state">
          <h3>{t("ui.systemsOverview.emptyTitle")}</h3>
          <p className="muted">{t("ui.systemsOverview.emptyDescription")}</p>
        </div>
      )}
    </section>
  );
}
