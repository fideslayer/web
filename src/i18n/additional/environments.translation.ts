// cspell:disable

export const ENVIRONMENTS_TRANSLATIONS = {
  en: {
    "ui.environments.eyebrow": "Systems",
    "ui.environments.title": "Environments",
    "ui.environments.description":
      "Create and manage environments for this System.",
    "ui.environments.systemMissingTitle": "System is unavailable",
    "ui.environments.systemMissingDescription":
      "This System is no longer available, so its Environments cannot be managed.",
    "ui.env.sharedList": "Shared list",
    "ui.env.systemList": "This System's list",
    "ui.env.usingShared":
      "Using the shared list. Add an environment to give this System its own list.",
    "ui.env.selected": "Selected",
  },
  hi: {
    "ui.environments.eyebrow": "प्रणाली",
    "ui.environments.title": "परिवेश",
    "ui.environments.description":
      "इस सिस्टम के लिए परिवेश बनाएँ और प्रबंधित करें।",
    "ui.environments.systemMissingTitle": "सिस्टम उपलब्ध नहीं है",
    "ui.environments.systemMissingDescription":
      "यह सिस्टम अब उपलब्ध नहीं है, इसलिए इसके परिवेश प्रबंधित नहीं किए जा सकते।",
    "ui.env.sharedList": "साझा सूची",
    "ui.env.systemList": "इस सिस्टम की सूची",
    "ui.env.usingShared":
      "साझा सूची उपयोग हो रही है। इस सिस्टम की अपनी सूची बनाने के लिए एक वातावरण जोड़ें।",
    "ui.env.selected": "चयनित",
  },
  es: {
    "ui.environments.eyebrow": "Sistemas",
    "ui.environments.title": "Entornos",
    "ui.environments.description":
      "Crea y gestiona los entornos de este sistema.",
    "ui.environments.systemMissingTitle": "El sistema no está disponible",
    "ui.environments.systemMissingDescription":
      "Este sistema ya no está disponible, por lo que sus entornos no se pueden gestionar.",
    "ui.env.sharedList": "Lista compartida",
    "ui.env.systemList": "Lista de este sistema",
    "ui.env.usingShared":
      "Se usa la lista compartida. Añade un entorno para dar a este sistema su propia lista.",
    "ui.env.selected": "Seleccionado",
  },
  he: {
    "ui.environments.eyebrow": "מערכות",
    "ui.environments.title": "סביבות",
    "ui.environments.description": "יצירה וניהול של סביבות עבור המערכת הזו.",
    "ui.environments.systemMissingTitle": "המערכת אינה זמינה",
    "ui.environments.systemMissingDescription":
      "המערכת הזו אינה זמינה עוד, ולכן לא ניתן לנהל את הסביבות שלה.",
    "ui.env.sharedList": "רשימה משותפת",
    "ui.env.systemList": "הרשימה של מערכת זו",
    "ui.env.usingShared":
      "בשימוש הרשימה המשותפת. הוסף סביבה כדי לתת למערכת זו רשימה משלה.",
    "ui.env.selected": "נבחר",
  },
} as const;

export type EnvironmentsTranslationKey =
  keyof typeof ENVIRONMENTS_TRANSLATIONS.en;
