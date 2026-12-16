// cspell:disable

export const ENVIRONMENT_SETTINGS_RESOURCE_STATE_TRANSLATIONS = {
  en: {
    "ui.env.loadFailed": "System environments could not be loaded",
    "ui.env.loadFailedDescription":
      "Your saved System environments are unavailable right now. Retry to load them before making changes.",
    "ui.env.retry": "Retry loading System environments",
  },
} as const;

export type EnvironmentSettingsResourceStateTranslationKey =
  keyof typeof ENVIRONMENT_SETTINGS_RESOURCE_STATE_TRANSLATIONS.en;
