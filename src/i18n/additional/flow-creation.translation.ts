export const FLOW_CREATION_TRANSLATIONS = {
  en: {
    "ui.flow.cancelCreation": "Cancel flow creation",
  },
} as const;

export type FlowCreationTranslationKey =
  keyof typeof FLOW_CREATION_TRANSLATIONS.en;
