import { literal } from "../../type-assertions";
// cspell:disable

export const NEW_RUN_TRANSLATIONS = literal({
  en: {
    "ui.newRun.eyebrow": "Run setup",
    "ui.newRun.title": "Start a validation run",
    "ui.newRun.description":
      "Capture the change, environment, flow goal, Report questions, and evidence expectations before runtime starts.",
  },
  hi: {
    "ui.newRun.eyebrow": "सेटअप चलाएँ",
    "ui.newRun.title": "सत्यापन रन प्रारंभ करें",
    "ui.newRun.description":
      "रनटाइम शुरू होने से पहले परिवर्तन, पर्यावरण, प्रवाह लक्ष्य, रिपोर्ट प्रश्न और साक्ष्य अपेक्षाओं को कैप्चर करें।",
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
});

export type NewRunTranslationKey = keyof typeof NEW_RUN_TRANSLATIONS.en;
