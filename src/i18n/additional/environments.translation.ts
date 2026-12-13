// cspell:disable

export const ENVIRONMENTS_TRANSLATIONS = {
  en: {
    "ui.environments.eyebrow": "Systems",
    "ui.environments.title": "Environments",
    "ui.environments.description":
      "Create and manage environments for this System.",
    "ui.environments.systemMissingTitle": "System is unavailable",
    "ui.environments.systemMissingDescription":
      "This System is no longer available, so its Environments cannot be managed.",
  },
} as const;

export type EnvironmentsTranslationKey =
  keyof typeof ENVIRONMENTS_TRANSLATIONS.en;
