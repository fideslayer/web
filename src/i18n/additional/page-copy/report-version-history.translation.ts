// cspell:disable

export const REPORT_VERSION_HISTORY_TRANSLATIONS = {
  en: {
    "ui.workspaceReports.versionHistoryLoadFailedDescription":
      "The version history is unavailable right now. Try again to reload it.",
  },
} as const;

export type ReportVersionHistoryTranslationKey =
  keyof typeof REPORT_VERSION_HISTORY_TRANSLATIONS.en;
