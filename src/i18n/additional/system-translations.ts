// cspell:disable

export const SYSTEM_TRANSLATIONS = {
  en: {
    "ui.system.pageEyebrow": "System",
    "ui.system.pageDescription":
      "Manage this System's Flows, Environments, and recurring schedules from one System page.",
    "ui.system.configuration": "System configuration",
    "ui.system.configurationDescription":
      "Schedules are saved against this System and can only target this System's Flows and Environments.",
    "ui.system.edit": "Edit systems and environments",
  },
  es: {
    "ui.system.pageEyebrow": "Sistema",
    "ui.system.pageDescription":
      "Gestiona los flujos, entornos y programaciones recurrentes de este sistema desde una sola página.",
    "ui.system.configuration": "Configuración del sistema",
    "ui.system.configurationDescription":
      "Las programaciones se guardan para este sistema y solo pueden usar sus flujos y entornos.",
    "ui.system.edit": "Editar sistemas y entornos",
  },
  he: {
    "ui.system.pageEyebrow": "מערכת",
    "ui.system.pageDescription":
      "ניהול הזרימות, הסביבות והתזמונים החוזרים של מערכת זו מדף אחד.",
    "ui.system.configuration": "הגדרות מערכת",
    "ui.system.configurationDescription":
      "התזמונים נשמרים עבור מערכת זו ויכולים להשתמש רק בזרימות ובסביבות שלה.",
    "ui.system.edit": "עריכת מערכות וסביבות",
  },
} as const;

export type SystemTranslationKey = keyof typeof SYSTEM_TRANSLATIONS.en;
