import { literal } from "../../type-assertions";
// cspell:disable

export const ENVIRONMENTS_TRANSLATIONS = literal({
  en: {
    "ui.environments.eyebrow": "Systems",
    "ui.environments.title": "System management",
    "ui.environments.description":
      "Manage product systems as the parent scope. Flows and Environments sit side by side under the System; Runs connect one Flow to one Environment. Runtime is fixed: every run uses Kubernetes.",
  },
  hi: {
    "ui.environments.eyebrow": "प्रणाली",
    "ui.environments.title": "सिस्टम प्रबंधन",
    "ui.environments.description":
      "उत्पाद प्रणालियों को मूल दायरे के रूप में प्रबंधित करें। सिस्टम के अंतर्गत प्रवाह और वातावरण साथ-साथ बैठते हैं; रन एक प्रवाह को एक पर्यावरण से जोड़ते हैं। रनटाइम निश्चित है: प्रत्येक रन कुबेरनेट्स का उपयोग करता है।",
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
});

export type EnvironmentsTranslationKey =
  keyof typeof ENVIRONMENTS_TRANSLATIONS.en;
