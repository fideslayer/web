import { literal } from "../../type-assertions";
// cspell:disable

export const SETTINGS_TRANSLATIONS = literal({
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
  hi: {
    "ui.settings.workspaceEyebrow": "कार्यस्थल सेटिंग्स",
    "ui.settings.workspaceTitle": "कार्यस्थल प्राथमिकताएँ",
    "ui.settings.workspaceDescription":
      "साझा कार्यस्थान कॉन्फ़िगरेशन को उपयोगकर्ता प्राथमिकताओं से अलग प्रबंधित करें।",
    "ui.settings.systemsTitle": "सिस्टम और वातावरण",
    "ui.settings.systemsDescription":
      "साझा सिस्टम लक्ष्य, पर्यावरण संकेत, और प्रत्येक रन द्वारा उपयोग किए जाने वाले रनटाइम विकल्प।",
    "ui.settings.manageSystems": "सिस्टम प्रबंधित करें",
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
});

export type SettingsTranslationKey = keyof typeof SETTINGS_TRANSLATIONS.en;
