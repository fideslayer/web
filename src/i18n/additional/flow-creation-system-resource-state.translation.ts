// cspell:disable

export const FLOW_CREATION_SYSTEM_RESOURCE_STATE_TRANSLATIONS = {
  en: {
    "ui.flow.creationSystemMissing": "System is no longer available",
    "ui.flow.creationSystemMissingDescription":
      "This Flow can no longer be created for the selected System. Return to the System and choose an available destination.",
  },
} as const;

export type FlowCreationSystemResourceStateTranslationKey =
  keyof typeof FLOW_CREATION_SYSTEM_RESOURCE_STATE_TRANSLATIONS.en;
