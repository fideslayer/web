import { literal } from "../../type-assertions";
// cspell:disable

export const SYSTEM_TRANSLATIONS = literal({
  en: {
    "ui.system.pageEyebrow": "System",
    "ui.system.pageDescription":
      "Manage this System's Flows, Environments, and recurring schedules from one System page.",
    "ui.system.configuration": "System configuration",
    "ui.system.configurationDescription":
      "Schedules are saved against this System and can only target this System's Flows and Environments.",
    "ui.system.edit": "Edit systems and environments",
    "ui.system.created": "System created",
    "ui.system.nextSteps": "What would you like to do next?",
    "ui.system.nextStepsDescription":
      "Create an environment or configure a Flow for this System.",
    "ui.system.createEnvironment": "Create an environment",
    "ui.system.configureFlow": "Configure a Flow",
    "ui.system.view": "View System",
  },
  hi: {
    "ui.system.pageEyebrow": "प्रणाली",
    "ui.system.pageDescription":
      "इस सिस्टम के प्रवाह, वातावरण और आवर्ती शेड्यूल को एक सिस्टम पेज से प्रबंधित करें।",
    "ui.system.configuration": "प्रणाली विन्यास",
    "ui.system.configurationDescription":
      "शेड्यूल इस सिस्टम के विरुद्ध सहेजे जाते हैं और केवल इस सिस्टम के प्रवाह और वातावरण को लक्षित कर सकते हैं।",
    "ui.system.edit": "सिस्टम और परिवेश संपादित करें",
    "ui.system.created": "सिस्टम बनाया गया",
    "ui.system.nextSteps": "अब आप क्या करना चाहेंगे?",
    "ui.system.nextStepsDescription":
      "इस सिस्टम के लिए एक परिवेश बनाएं या एक प्रवाह कॉन्फ़िगर करें।",
    "ui.system.createEnvironment": "परिवेश बनाएं",
    "ui.system.configureFlow": "प्रवाह कॉन्फ़िगर करें",
    "ui.system.view": "सिस्टम देखें",
  },
  es: {
    "ui.system.pageEyebrow": "Sistema",
    "ui.system.pageDescription":
      "Gestiona los flujos, entornos y programaciones recurrentes de este sistema desde una sola página.",
    "ui.system.configuration": "Configuración del sistema",
    "ui.system.configurationDescription":
      "Las programaciones se guardan para este sistema y solo pueden usar sus flujos y entornos.",
    "ui.system.edit": "Editar sistemas y entornos",
    "ui.system.created": "Sistema creado",
    "ui.system.nextSteps": "¿Qué te gustaría hacer ahora?",
    "ui.system.nextStepsDescription":
      "Crea un entorno o configura un flujo para este sistema.",
    "ui.system.createEnvironment": "Crear un entorno",
    "ui.system.configureFlow": "Configurar un flujo",
    "ui.system.view": "Ver sistema",
  },
  he: {
    "ui.system.pageEyebrow": "מערכת",
    "ui.system.pageDescription":
      "ניהול הזרימות, הסביבות והתזמונים החוזרים של מערכת זו מדף אחד.",
    "ui.system.configuration": "הגדרות מערכת",
    "ui.system.configurationDescription":
      "התזמונים נשמרים עבור מערכת זו ויכולים להשתמש רק בזרימות ובסביבות שלה.",
    "ui.system.edit": "עריכת מערכות וסביבות",
    "ui.system.created": "המערכת נוצרה",
    "ui.system.nextSteps": "מה תרצה/י לעשות עכשיו?",
    "ui.system.nextStepsDescription":
      "אפשר ליצור סביבה או להגדיר זרימה עבור מערכת זו.",
    "ui.system.createEnvironment": "יצירת סביבה",
    "ui.system.configureFlow": "הגדרת זרימה",
    "ui.system.view": "הצגת מערכת",
  },
});

export type SystemTranslationKey = keyof typeof SYSTEM_TRANSLATIONS.en;
