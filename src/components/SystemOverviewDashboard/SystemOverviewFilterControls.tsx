import { useRef } from "react";
import { useTranslation } from "../../i18n";
import type { SystemOverviewStatus } from "./systemOverviewFilters";

type SystemOverviewFilterControlsProps = {
  filteredCount: number;
  onQueryChange: (query: string) => void;
  onReset: () => void;
  onStatusChange: (status: SystemOverviewStatus) => void;
  query: string;
  status: SystemOverviewStatus;
  totalCount: number;
};

export function SystemOverviewFilterControls({
  filteredCount,
  onQueryChange,
  onReset,
  onStatusChange,
  query,
  status,
  totalCount,
}: SystemOverviewFilterControlsProps) {
  const { t } = useTranslation();
  const searchRef = useRef<HTMLInputElement>(null);
  const hasActiveFilters = query.length > 0 || status !== "all";

  return (
    <div className="systems-overview-filters">
      <div className="systems-overview-filter-fields">
        <label>
          <span>{t("ui.systemsOverview.searchLabel")}</span>
          <input
            ref={searchRef}
            onChange={(event) => {
              onQueryChange(event.currentTarget.value);
            }}
            placeholder={t("ui.systemsOverview.searchPlaceholder")}
            type="search"
            value={query}
          />
        </label>
        <label>
          <span>{t("ui.systemsOverview.statusLabel")}</span>
          <select
            onChange={(event) => {
              const value = event.currentTarget.value;
              if (
                value === "all" ||
                value === "needs-setup" ||
                value === "first-run" ||
                value === "has-runs"
              )
                onStatusChange(value);
            }}
            value={status}
          >
            <option value="all">{t("ui.systemsOverview.statusAll")}</option>
            <option value="needs-setup">
              {t("ui.systemsOverview.statusNeedsSetup")}
            </option>
            <option value="first-run">
              {t("ui.systemsOverview.statusFirstRun")}
            </option>
            <option value="has-runs">
              {t("ui.systemsOverview.statusHasRuns")}
            </option>
          </select>
        </label>
      </div>
      <div
        aria-live="polite"
        className="systems-overview-filter-results"
        role="status"
      >
        <span>
          {t("ui.systemsOverview.resultCount", {
            filtered: String(filteredCount),
            total: String(totalCount),
          })}
        </span>
        {hasActiveFilters ? (
          <button
            onClick={() => {
              onReset();
              searchRef.current?.focus();
            }}
            type="button"
          >
            {t("ui.systemsOverview.clearFilters")}
          </button>
        ) : null}
      </div>
    </div>
  );
}
