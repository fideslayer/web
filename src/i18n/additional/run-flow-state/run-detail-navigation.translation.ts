// cspell:disable

export const RUN_DETAIL_NAVIGATION_TRANSLATIONS = {
  en: {
    "ui.runDetail.contextUnavailable": "Some Run context is unavailable",
    "ui.runDetail.contextUnavailableDescription":
      "You can still review this Run's evidence. Retry to restore its navigation context.",
    "ui.runDetail.flowsUnavailable": "Linked Flow details could not be loaded.",
    "ui.runDetail.runsUnavailable": "Run list context could not be loaded.",
    "ui.runDetail.retryContext": "Retry context",
  },
} as const;

export type RunDetailNavigationTranslationKey =
  keyof typeof RUN_DETAIL_NAVIGATION_TRANSLATIONS.en;
