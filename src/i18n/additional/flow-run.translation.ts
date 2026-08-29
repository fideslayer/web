// cspell:disable

export const FLOW_RUN_TRANSLATIONS = {
  en: { "ui.flow.configureRun": "Configure run" },
  hi: { "ui.flow.configureRun": "रन कॉन्फ़िगर करें" },
  es: { "ui.flow.configureRun": "Configurar ejecución" },
  he: { "ui.flow.configureRun": "הגדרת הרצה" },
} as const;

export type FlowRunTranslationKey = keyof typeof FLOW_RUN_TRANSLATIONS.en;
