// cspell:disable

export const NEW_RUN_TRANSLATIONS = {
  en: {
    "ui.newRun.eyebrow": "Run setup",
    "ui.newRun.title": "Start a validation run",
    "ui.newRun.description":
      "Capture the change, environment, flow goal, Report questions, and evidence expectations before runtime starts.",
  },
  es: {
    "ui.newRun.eyebrow": "Configuración de ejecución",
    "ui.newRun.title": "Iniciar una ejecución de validación",
    "ui.newRun.description":
      "Captura el cambio, entorno, objetivo del flujo, preguntas del informe y evidencias esperadas antes de iniciar el runtime.",
  },
  he: {
    "ui.newRun.eyebrow": "הגדרת הרצה",
    "ui.newRun.title": "התחלת הרצת ולידציה",
    "ui.newRun.description":
      "תיעוד השינוי, הסביבה, מטרת הזרימה, שאלות הדוח והראיות הצפויות לפני תחילת ה־runtime.",
  },
} as const;

export type NewRunTranslationKey = keyof typeof NEW_RUN_TRANSLATIONS.en;
