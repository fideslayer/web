// cspell:disable

export const FLOW_RUN_TRANSLATIONS = {
  en: {
    "ui.flow.configureRun": "Configure run",
    "ui.flow.runStartFailed": "Run could not be started",
    "ui.flow.runStartRetry": "Try again",
  },
  hi: {
    "ui.flow.configureRun": "रन कॉन्फ़िगर करें",
    "ui.flow.runStartFailed": "रन शुरू नहीं हो सका",
    "ui.flow.runStartRetry": "फिर कोशिश करें",
  },
  es: {
    "ui.flow.configureRun": "Configurar ejecución",
    "ui.flow.runStartFailed": "No se pudo iniciar la ejecución",
    "ui.flow.runStartRetry": "Intentar de nuevo",
  },
  he: {
    "ui.flow.configureRun": "הגדרת הרצה",
    "ui.flow.runStartFailed": "לא ניתן היה להתחיל את ההרצה",
    "ui.flow.runStartRetry": "ניסיון חוזר",
  },
} as const;

export type FlowRunTranslationKey = keyof typeof FLOW_RUN_TRANSLATIONS.en;
