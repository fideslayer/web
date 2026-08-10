// cspell:disable

export const MODEL_TRANSLATIONS = {
  en: {
    "ui.model.eyebrow": "System run model",
    "ui.model.title": "System owns Flows and Environments",
    "ui.model.description":
      "Flows are reusable journeys. Environments are runnable targets. A Run connects one Flow to one Environment.",
    "ui.model.paths": "Canonical system resource paths",
    "ui.model.rule":
      "How it runs: System is the parent; Flows and Environments are siblings; a Run uses one Flow with one Environment.",
  },
  es: {
    "ui.model.eyebrow": "Modelo de ejecución del sistema",
    "ui.model.title": "El sistema posee flujos y entornos",
    "ui.model.description":
      "Los flujos son recorridos reutilizables. Los entornos son objetivos ejecutables. Una ejecución conecta un flujo con un entorno.",
    "ui.model.paths": "Rutas canónicas de recursos del sistema",
    "ui.model.rule":
      "Así funciona: el sistema es el padre; flujos y entornos son hermanos; una ejecución usa un flujo con un entorno.",
  },
  he: {
    "ui.model.eyebrow": "מודל הרצה של מערכת",
    "ui.model.title": "המערכת מנהלת זרימות וסביבות",
    "ui.model.description":
      "זרימות הן מסעות לשימוש חוזר. סביבות הן יעדים להרצה. הרצה מחברת זרימה אחת לסביבה אחת.",
    "ui.model.paths": "נתיבי משאבים קנוניים",
    "ui.model.rule":
      "כך זה עובד: System הוא ההורה; Flows ו־Environments הם אחים; Run משתמש בזרימה אחת עם סביבה אחת.",
  },
} as const;

export type ModelTranslationKey = keyof typeof MODEL_TRANSLATIONS.en;
