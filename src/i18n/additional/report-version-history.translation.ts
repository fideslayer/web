// cspell:disable

export const REPORT_VERSION_HISTORY_TRANSLATIONS = {
  en: {
    "ui.workspaceReports.versionHistoryLoadFailedDescription":
      "The version history is unavailable right now. Try again to reload it.",
  },
  es: {
    "ui.workspaceReports.versionHistoryLoadFailedDescription":
      "El historial de versiones no está disponible en este momento. Inténtalo de nuevo para recargarlo.",
  },
  he: {
    "ui.workspaceReports.versionHistoryLoadFailedDescription":
      "היסטוריית הגרסאות אינה זמינה כעת. נסו שוב כדי לטעון אותה מחדש.",
  },
  hi: {
    "ui.workspaceReports.versionHistoryLoadFailedDescription":
      "संस्करण इतिहास अभी उपलब्ध नहीं है। उसे फिर से लोड करने के लिए दोबारा कोशिश करें।",
  },
} as const;

export type ReportVersionHistoryTranslationKey =
  keyof typeof REPORT_VERSION_HISTORY_TRANSLATIONS.en;
