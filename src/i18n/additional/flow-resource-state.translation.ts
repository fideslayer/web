// cspell:disable

export const FLOW_RESOURCE_STATE_TRANSLATIONS = {
  en: {
    "ui.flow.diagramEmpty": "No diagram has been saved for this Flow.",
    "ui.flow.loadFailed": "Flow could not be loaded",
    "ui.flow.loadFailedDescription":
      "The Flow editor is unavailable right now. Retry to load it again.",
    "ui.flow.retry": "Retry loading Flow",
    "ui.flow.notFoundDescription":
      "This Flow is no longer available. Return to Flows and select another Flow.",
  },
  hi: {
    "ui.flow.diagramEmpty": "इस फ़्लो के लिए कोई आरेख सहेजा नहीं गया है।",
    "ui.flow.loadFailed": "फ़्लो लोड नहीं हो सका",
    "ui.flow.loadFailedDescription":
      "फ़्लो संपादक अभी उपलब्ध नहीं है। इसे फिर से लोड करने के लिए पुनः प्रयास करें।",
    "ui.flow.retry": "फ़्लो लोड करने का पुनः प्रयास करें",
    "ui.flow.notFoundDescription":
      "यह फ़्लो अब उपलब्ध नहीं है। फ़्लो पर वापस जाएँ और दूसरा फ़्लो चुनें।",
  },
  es: {
    "ui.flow.diagramEmpty":
      "No se ha guardado ningún diagrama para este flujo.",
    "ui.flow.loadFailed": "No se pudo cargar el flujo",
    "ui.flow.loadFailedDescription":
      "El editor de flujos no está disponible en este momento. Vuelve a intentarlo para cargarlo de nuevo.",
    "ui.flow.retry": "Reintentar cargar el flujo",
    "ui.flow.notFoundDescription":
      "Este flujo ya no está disponible. Vuelve a Flujos y selecciona otro flujo.",
  },
  he: {
    "ui.flow.diagramEmpty": "לא נשמרה דיאגרמה עבור זרימה זו.",
    "ui.flow.loadFailed": "לא ניתן לטעון את הזרימה",
    "ui.flow.loadFailedDescription":
      "עורך ה-Flow אינו זמין כרגע. נסו לטעון אותו שוב.",
    "ui.flow.retry": "ניסיון נוסף לטעון את ה-Flow",
    "ui.flow.notFoundDescription":
      "ה-Flow הזה אינו זמין עוד. חזרו לזרימות ובחרו Flow אחר.",
  },
} as const;

export type FlowResourceStateTranslationKey =
  keyof typeof FLOW_RESOURCE_STATE_TRANSLATIONS.en;
