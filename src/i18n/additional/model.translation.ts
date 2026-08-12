import { literal } from "../../type-assertions";
// cspell:disable

export const MODEL_TRANSLATIONS = literal({
  en: {
    "ui.model.eyebrow": "System run model",
    "ui.model.title": "System owns Flows and Environments",
    "ui.model.description":
      "Flows are reusable journeys. Environments are runnable targets. A Run connects one Flow to one Environment.",
    "ui.model.paths": "Canonical system resource paths",
    "ui.model.rule":
      "How it runs: System is the parent; Flows and Environments are siblings; a Run uses one Flow with one Environment.",
  },
  hi: {
    "ui.model.eyebrow": "सिस्टम रन मॉडल",
    "ui.model.title": "सिस्टम प्रवाह और वातावरण का स्वामी है",
    "ui.model.description":
      "प्रवाह पुन: प्रयोज्य यात्राएँ हैं। परिवेश चलाने योग्य लक्ष्य हैं. एक रन एक प्रवाह को एक वातावरण से जोड़ता है।",
    "ui.model.paths": "कैनोनिकल सिस्टम संसाधन पथ",
    "ui.model.rule":
      "यह कैसे चलता है: सिस्टम जनक है; प्रवाह और पर्यावरण सहोदर हैं; एक रन एक वातावरण के साथ एक प्रवाह का उपयोग करता है।",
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
});

export type ModelTranslationKey = keyof typeof MODEL_TRANSLATIONS.en;
