import { useRef } from "react";
import { useTranslation } from "../../i18n";

type SystemOverviewSearchControlsProps = {
  filteredCount: number;
  onQueryChange: (query: string) => void;
  query: string;
  totalCount: number;
};

export function SystemOverviewSearchControls({
  filteredCount,
  onQueryChange,
  query,
  totalCount,
}: SystemOverviewSearchControlsProps) {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);
  const clearSearch = () => {
    onQueryChange("");
    inputRef.current?.focus();
  };

  return (
    <>
      <div className="systems-overview-search" role="search">
        <label htmlFor="systems-overview-search-input">
          {t("ui.systemsOverview.search")}
        </label>
        <div className="systems-overview-search-controls">
          <input
            ref={inputRef}
            aria-describedby="systems-overview-search-status"
            id="systems-overview-search-input"
            maxLength={200}
            onChange={(event) => onQueryChange(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") onQueryChange("");
            }}
            placeholder={t("ui.systemsOverview.searchPlaceholder")}
            type="search"
            value={query}
          />
          {query ? (
            <button
              className="settings-link"
              onClick={clearSearch}
              type="button"
            >
              {t("ui.systemsOverview.clearSearch")}
            </button>
          ) : null}
        </div>
        <p
          aria-live="polite"
          className="muted systems-overview-search-status"
          id="systems-overview-search-status"
          role="status"
        >
          {t("ui.systemsOverview.resultCount", {
            filtered: String(filteredCount),
            total: String(totalCount),
          })}
        </p>
      </div>
      {filteredCount === 0 ? (
        <div className="empty-state-card systems-empty-state" role="status">
          <h3>{t("ui.systemsOverview.searchEmptyTitle")}</h3>
          <p className="muted">
            {t("ui.systemsOverview.searchEmptyDescription")}
          </p>
          <button className="new-flow-link" onClick={clearSearch} type="button">
            {t("ui.systemsOverview.clearSearch")}
          </button>
        </div>
      ) : null}
    </>
  );
}
