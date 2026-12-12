// cspell:disable

export const NEW_RUN_TRANSLATIONS = {
  en: {
    "ui.newRun.eyebrow": "Run setup",
    "ui.newRun.title": "Start a validation run",
    "ui.newRun.description":
      "Capture the change, environment, flow goal, Report questions, and evidence expectations before runtime starts.",
    "ui.newRun.loading": "Loading Run setup…",
    "ui.newRun.loadFailed": "Run setup could not be loaded",
    "ui.newRun.loadFailedDescription":
      "Flows or Reports could not be loaded. Try again before starting a Run.",
    "ui.newRun.flowsUnavailable": "Flows could not be loaded.",
    "ui.newRun.reportsUnavailable": "Reports could not be loaded.",
    "ui.newRun.retry": "Try again",
  },
  hi: {
    "ui.newRun.eyebrow": "सेटअप चलाएँ",
    "ui.newRun.title": "सत्यापन रन प्रारंभ करें",
    "ui.newRun.description":
      "रनटाइम शुरू होने से पहले परिवर्तन, पर्यावरण, प्रवाह लक्ष्य, रिपोर्ट प्रश्न और साक्ष्य अपेक्षाओं को कैप्चर करें।",
    "ui.newRun.loading": "रन सेटअप लोड हो रहा है…",
    "ui.newRun.loadFailed": "रन सेटअप लोड नहीं हो सका",
    "ui.newRun.loadFailedDescription":
      "प्रवाह या रिपोर्ट लोड नहीं हो सके। रन शुरू करने से पहले फिर कोशिश करें।",
    "ui.newRun.flowsUnavailable": "प्रवाह लोड नहीं हो सके।",
    "ui.newRun.reportsUnavailable": "रिपोर्ट लोड नहीं हो सकीं।",
    "ui.newRun.retry": "फिर कोशिश करें",
  },
  es: {
    "ui.newRun.eyebrow": "Configuración de ejecución",
    "ui.newRun.title": "Iniciar una ejecución de validación",
    "ui.newRun.description":
      "Captura el cambio, entorno, objetivo del flujo, preguntas del informe y evidencias esperadas antes de iniciar el runtime.",
    "ui.newRun.loading": "Cargando la configuración de ejecución…",
    "ui.newRun.loadFailed": "No se pudo cargar la configuración de ejecución",
    "ui.newRun.loadFailedDescription":
      "No se pudieron cargar los flujos o informes. Inténtalo de nuevo antes de iniciar una ejecución.",
    "ui.newRun.flowsUnavailable": "No se pudieron cargar los flujos.",
    "ui.newRun.reportsUnavailable": "No se pudieron cargar los informes.",
    "ui.newRun.retry": "Intentarlo de nuevo",
  },
  he: {
    "ui.newRun.eyebrow": "הגדרת הרצה",
    "ui.newRun.title": "התחלת הרצת ולידציה",
    "ui.newRun.description":
      "תיעוד השינוי, הסביבה, מטרת הזרימה, שאלות הדוח והראיות הצפויות לפני תחילת ה־runtime.",
    "ui.newRun.loading": "הגדרת ההרצה נטענת…",
    "ui.newRun.loadFailed": "לא ניתן היה לטעון את הגדרת ההרצה",
    "ui.newRun.loadFailedDescription":
      "לא ניתן היה לטעון זרימות או דוחות. נסו שוב לפני התחלת הרצה.",
    "ui.newRun.flowsUnavailable": "לא ניתן היה לטעון זרימות.",
    "ui.newRun.reportsUnavailable": "לא ניתן היה לטעון דוחות.",
    "ui.newRun.retry": "ניסיון חוזר",
  },
} as const;

export type NewRunTranslationKey = keyof typeof NEW_RUN_TRANSLATIONS.en;
