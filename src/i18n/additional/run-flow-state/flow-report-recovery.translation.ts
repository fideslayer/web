// cspell:disable

export const FLOW_REPORT_RECOVERY_TRANSLATIONS = {
  en: {
    "ui.flow.reportsUnavailable": "Reports are unavailable",
    "ui.flow.reportsUnavailableDescription":
      "Existing Report selections are preserved until the Reports for this System can be loaded.",
    "ui.flow.reportsRetry": "Retry loading Reports",
  },
} as const;

export type FlowReportRecoveryTranslationKey =
  keyof typeof FLOW_REPORT_RECOVERY_TRANSLATIONS.en;
