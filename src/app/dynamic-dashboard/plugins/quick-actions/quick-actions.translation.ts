import type { Locale } from "../../../../i18n/translation";

const ENGLISH_TRANSLATIONS = {
  "app.dashboard.quickActions.title": "Quick actions",
  "app.dashboard.quickActions.description": "Start a common workspace task.",
  "app.dashboard.quickActions.create-flow": "Create flow",
  "app.dashboard.quickActions.run-system": "Run system",
  "app.dashboard.quickActions.review-reports": "Reports",
  "app.dashboard.quickActions.inspect-runs": "Runs",
} as const;

export type QuickActionsTranslationKey = keyof typeof ENGLISH_TRANSLATIONS;

export const QUICK_ACTIONS_TRANSLATIONS = {
  en: ENGLISH_TRANSLATIONS,
  es: {
    "app.dashboard.quickActions.title": "Acciones rápidas",
    "app.dashboard.quickActions.description":
      "Inicia una tarea habitual del espacio de trabajo.",
    "app.dashboard.quickActions.create-flow": "Crear flujo",
    "app.dashboard.quickActions.run-system": "Ejecutar sistema",
    "app.dashboard.quickActions.review-reports": "Informes",
    "app.dashboard.quickActions.inspect-runs": "Ejecuciones",
  },
  he: {
    "app.dashboard.quickActions.title": "פעולות מהירות",
    "app.dashboard.quickActions.description": "התחלת משימת סביבת עבודה נפוצה.",
    "app.dashboard.quickActions.create-flow": "יצירת זרימה",
    "app.dashboard.quickActions.run-system": "הרצת מערכת",
    "app.dashboard.quickActions.review-reports": "דוחות",
    "app.dashboard.quickActions.inspect-runs": "הרצות",
  },
  hi: {
    "app.dashboard.quickActions.title": "त्वरित कार्रवाइयां",
    "app.dashboard.quickActions.description":
      "एक सामान्य कार्यस्थान कार्य शुरू करें।",
    "app.dashboard.quickActions.create-flow": "फ़्लो बनाएं",
    "app.dashboard.quickActions.run-system": "सिस्टम चलाएं",
    "app.dashboard.quickActions.review-reports": "रिपोर्ट",
    "app.dashboard.quickActions.inspect-runs": "रन",
  },
} as const satisfies Record<Locale, Record<QuickActionsTranslationKey, string>>;
