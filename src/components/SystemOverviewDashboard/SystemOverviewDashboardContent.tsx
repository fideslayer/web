import { useState } from "react";
import Link from "next/link";
import { useTranslation } from "../../i18n";
import { SystemOverviewCardGrid } from "./SystemOverviewCardGrid";
import { SystemOverviewFilterControls } from "./SystemOverviewFilterControls";
import {
  filterSystemOverviewCards,
  type SystemOverviewStatus,
} from "./systemOverviewFilters";
import { SystemOverviewSummary } from "./SystemOverviewSummary";
import type { SystemOverviewCard } from "./systemOverviewTypes";

export type SystemOverviewDashboardContentProps = {
  cards: SystemOverviewCard[];
  eyebrow: string;
  manageLabel: string;
  newSystemPath: string;
  onSelectSystem: (systemId: string) => void;
  workspaceName: string | null;
};

export function SystemOverviewDashboardContent({
  cards,
  eyebrow,
  manageLabel,
  newSystemPath,
  onSelectSystem,
  workspaceName,
}: SystemOverviewDashboardContentProps) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<SystemOverviewStatus>("all");
  const { t } = useTranslation();
  const filteredCards = filterSystemOverviewCards(cards, { query, status });
  const clearFilters = () => {
    setQuery("");
    setStatus("all");
  };

  return (
    <section
      className="workspace-home systems-overview"
      aria-labelledby="workspace-home-title"
    >
      <div className="systems-overview-hero">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h2 id="workspace-home-title">{t("ui.systemsOverview.title")}</h2>
          <p className="muted">{t("ui.systemsOverview.description")}</p>
        </div>
        <Link className="new-flow-link" href={newSystemPath}>
          {t("ui.systemsOverview.create")}
        </Link>
      </div>
      <SystemOverviewSummary cards={cards} />
      {cards.length === 0 ? (
        <div className="empty-state-card systems-empty-state">
          <h3>{t("ui.systemsOverview.emptyTitle")}</h3>
          <p className="muted">{t("ui.systemsOverview.emptyDescription")}</p>
        </div>
      ) : (
        <>
          <SystemOverviewFilterControls
            filteredCount={filteredCards.length}
            onQueryChange={setQuery}
            onReset={clearFilters}
            onStatusChange={setStatus}
            query={query}
            status={status}
            totalCount={cards.length}
          />
          {filteredCards.length > 0 ? (
            <SystemOverviewCardGrid
              cards={filteredCards}
              listLabel={t("ui.systemsOverview.list")}
              manageLabel={manageLabel}
              onSelectSystem={onSelectSystem}
              workspaceName={workspaceName}
            />
          ) : (
            <div className="empty-state-card systems-overview-no-results">
              <h3>{t("ui.systemsOverview.noResultsTitle")}</h3>
              <p className="muted">
                {t("ui.systemsOverview.noResultsDescription")}
              </p>
            </div>
          )}
        </>
      )}
    </section>
  );
}
