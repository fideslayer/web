// cspell:disable

export const RUN_HISTORY_TRANSLATIONS = {
  en: {
    "ui.system.allEnvironments": "All environments",
    "ui.system.allReviewDecisions": "All review decisions",
    "ui.system.clearRunFilters": "Clear filters",
    "ui.system.filterAttentionRequired": "Show only Runs needing attention",
    "ui.system.filterCreatedAfter": "Created on or after (UTC)",
    "ui.system.filterCreatedBefore": "Created on or before (UTC)",
    "ui.system.filterEnvironment": "Environment",
    "ui.system.filterReviewDecision": "Human review",
    "ui.system.noEnvironment": "No environment selected",
    "ui.system.runHistoryCopyLink": "Copy link",
    "ui.system.runHistoryLinkCopied": "Link copied to clipboard.",
    "ui.system.runHistoryLinkCopyUnavailable":
      "Copying isn't available in this browser. Copy the address bar URL instead.",
    "ui.system.runHistoryExport": "Download CSV",
    "ui.system.runHistoryLoading": "Loading Run history…",
    "ui.system.runHistoryInvalidDateRange":
      "The end date must be the same as or later than the start date.",
    "ui.system.runHistoryLoadFailed": "Run history could not be loaded",
    "ui.system.runHistoryEmpty":
      "No Runs have been recorded for this System yet.",
    "ui.system.runHistoryAttentionOnly":
      "Showing Runs that need attention: blocked or failed.",
    "ui.system.runHistoryNoMatches": "No Runs match the selected filters.",
    "ui.system.runHistoryPage": "Page {page}",
    "ui.system.runHistoryRetry": "Try again",
    "ui.system.runHistoryPagination": "Run history pages",
    "ui.system.runHistoryResults":
      "Showing {count} Runs — page {page} of {pageCount}",
    "ui.system.runHistoryStartRun": "Start a Run",
    "ui.system.unreviewed": "Not reviewed",
  },
} as const;

export type RunHistoryTranslationKey = keyof typeof RUN_HISTORY_TRANSLATIONS.en;
