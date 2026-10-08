// cspell:disable

export const ENVIRONMENTS_TRANSLATIONS = {
  en: {
    "ui.env.search": "Search environments",
    "ui.env.searchPlaceholder": "Search by environment name",
    "ui.env.searchResultCount": "Showing {filtered} of {total} environments",
    "ui.env.searchEmpty": "No environments match this search.",
    "ui.env.clearSearch": "Clear search",
    "ui.environments.eyebrow": "Systems",
    "ui.environments.title": "Environments",
    "ui.environments.description":
      "Create and manage environments for this System.",
    "ui.environments.systemMissingTitle": "System is unavailable",
    "ui.environments.systemMissingDescription":
      "This System is no longer available, so its Environments cannot be managed.",
  },
  hi: {
    "ui.env.search": "पर्यावरण खोजें",
    "ui.env.searchPlaceholder": "पर्यावरण नाम से खोजें",
    "ui.env.searchResultCount":
      "{total} में से {filtered} पर्यावरण दिखाए जा रहे हैं",
    "ui.env.searchEmpty": "इस खोज से कोई पर्यावरण मेल नहीं खाता।",
    "ui.env.clearSearch": "खोज साफ़ करें",
    "ui.environments.eyebrow": "प्रणाली",
    "ui.environments.title": "परिवेश",
    "ui.environments.description":
      "इस सिस्टम के लिए परिवेश बनाएँ और प्रबंधित करें।",
    "ui.environments.systemMissingTitle": "सिस्टम उपलब्ध नहीं है",
    "ui.environments.systemMissingDescription":
      "यह सिस्टम अब उपलब्ध नहीं है, इसलिए इसके परिवेश प्रबंधित नहीं किए जा सकते।",
  },
  es: {
    "ui.env.search": "Buscar entornos",
    "ui.env.searchPlaceholder": "Buscar por nombre de entorno",
    "ui.env.searchResultCount": "Mostrando {filtered} de {total} entornos",
    "ui.env.searchEmpty": "No hay entornos que coincidan con esta búsqueda.",
    "ui.env.clearSearch": "Borrar búsqueda",
    "ui.environments.eyebrow": "Sistemas",
    "ui.environments.title": "Entornos",
    "ui.environments.description":
      "Crea y gestiona los entornos de este sistema.",
    "ui.environments.systemMissingTitle": "El sistema no está disponible",
    "ui.environments.systemMissingDescription":
      "Este sistema ya no está disponible, por lo que sus entornos no se pueden gestionar.",
  },
  he: {
    "ui.env.search": "חיפוש סביבות",
    "ui.env.searchPlaceholder": "חיפוש לפי שם סביבה",
    "ui.env.searchResultCount": "מוצגות {filtered} מתוך {total} סביבות",
    "ui.env.searchEmpty": "אין סביבות התואמות לחיפוש הזה.",
    "ui.env.clearSearch": "ניקוי החיפוש",
    "ui.environments.eyebrow": "מערכות",
    "ui.environments.title": "סביבות",
    "ui.environments.description": "יצירה וניהול של סביבות עבור המערכת הזו.",
    "ui.environments.systemMissingTitle": "המערכת אינה זמינה",
    "ui.environments.systemMissingDescription":
      "המערכת הזו אינה זמינה עוד, ולכן לא ניתן לנהל את הסביבות שלה.",
  },
} as const;

export type EnvironmentsTranslationKey =
  keyof typeof ENVIRONMENTS_TRANSLATIONS.en;
