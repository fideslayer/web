type ReportCatalogSearchFeedbackInput = {
  filteredCount: number;
  query: string;
  totalCount: number;
};

export type ReportCatalogSearchFeedback = {
  hasActiveQuery: boolean;
  hasMatches: boolean;
  showClearSearchAction: boolean;
  showControls: boolean;
};

export function reportCatalogSearchFeedback({
  filteredCount,
  query,
  totalCount,
}: ReportCatalogSearchFeedbackInput): ReportCatalogSearchFeedback {
  const hasActiveQuery = query.trim().length > 0;
  const hasMatches = filteredCount > 0;

  return {
    hasActiveQuery,
    hasMatches,
    showClearSearchAction: hasActiveQuery && hasMatches,
    showControls: totalCount > 0,
  };
}
