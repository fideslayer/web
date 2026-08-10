// cspell:disable

export const SETTINGS_TRANSLATIONS = {
  en: {
    "ui.settings.workspaceEyebrow": "Workspace settings",
    "ui.settings.workspaceTitle": "Workspace preferences",
    "ui.settings.workspaceDescription":
      "Manage shared workspace configuration separately from user preferences.",
    "ui.settings.systemsTitle": "Systems and environments",
    "ui.settings.systemsDescription":
      "Shared system targets, environment prompts, and runtime choices used by every run.",
    "ui.settings.manageSystems": "Manage systems",
  },
  es: {
    "ui.settings.workspaceEyebrow": "Configuración del workspace",
    "ui.settings.workspaceTitle": "Preferencias del workspace",
    "ui.settings.workspaceDescription":
      "Gestiona la configuración compartida del workspace por separado de las preferencias de usuario.",
    "ui.settings.systemsTitle": "Sistemas y entornos",
    "ui.settings.systemsDescription":
      "Objetivos de sistema compartidos, prompts de entorno y opciones de runtime usadas por cada ejecución.",
    "ui.settings.manageSystems": "Gestionar sistemas",
  },
  he: {
    "ui.settings.workspaceEyebrow": "הגדרות סביבת העבודה",
    "ui.settings.workspaceTitle": "העדפות סביבת העבודה",
    "ui.settings.workspaceDescription":
      "ניהול הגדרות משותפות של סביבת העבודה בנפרד מהעדפות המשתמש.",
    "ui.settings.systemsTitle": "מערכות וסביבות",
    "ui.settings.systemsDescription":
      "יעדי מערכת משותפים, הנחיות סביבה ואפשרויות runtime המשמשים כל הרצה.",
    "ui.settings.manageSystems": "ניהול מערכות",
  },
} as const;

export type SettingsTranslationKey = keyof typeof SETTINGS_TRANSLATIONS.en;
