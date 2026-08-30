export const FLOW_CREATION_TRANSLATIONS = {
  en: {
    "ui.flow.cancelCreation": "Cancel flow creation",
  },
  hi: {
    "ui.flow.cancelCreation": "प्रवाह बनाना रद्द करें",
  },
  es: {
    "ui.flow.cancelCreation": "Cancelar la creación del flujo",
  },
  he: {
    "ui.flow.cancelCreation": "ביטול יצירת הזרימה",
  },
} as const;

export type FlowCreationTranslationKey =
  keyof typeof FLOW_CREATION_TRANSLATIONS.en;
