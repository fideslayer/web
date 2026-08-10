// cspell:disable

export const ENVIRONMENTS_TRANSLATIONS = {
  en: {
    "ui.environments.eyebrow": "Systems",
    "ui.environments.title": "System management",
    "ui.environments.description":
      "Manage product systems as the parent scope. Flows and Environments sit side by side under the System; Runs connect one Flow to one Environment. Runtime is fixed: every run uses Kubernetes.",
  },
  es: {
    "ui.environments.eyebrow": "Sistemas",
    "ui.environments.title": "Gestión de sistemas",
    "ui.environments.description":
      "Gestiona los sistemas de producto como ámbito principal. Los flujos y entornos viven bajo el sistema; las ejecuciones conectan un flujo con un entorno. El runtime es fijo: cada ejecución usa Kubernetes.",
  },
  he: {
    "ui.environments.eyebrow": "מערכות",
    "ui.environments.title": "ניהול מערכות",
    "ui.environments.description":
      "ניהול מערכות המוצר כהיקף הראשי. זרימות וסביבות נמצאות תחת המערכת; הרצות מחברות זרימה אחת לסביבה אחת. ה־runtime קבוע: כל הרצה משתמשת ב־Kubernetes.",
  },
} as const;

export type EnvironmentsTranslationKey =
  keyof typeof ENVIRONMENTS_TRANSLATIONS.en;
