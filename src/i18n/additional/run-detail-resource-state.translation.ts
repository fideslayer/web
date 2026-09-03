export const RUN_DETAIL_RESOURCE_STATE_TRANSLATIONS = {
  en: {
    "ui.runs.detailLoading": "Loading Run details…",
    "ui.runs.detailLoadFailed": "Run details are unavailable",
    "ui.runs.detailLoadFailedDescription":
      "We could not load this Run's details. Check your connection and try again.",
    "ui.runs.detailRetry": "Retry",
    "ui.runs.detailNotFound": "Run details not found",
    "ui.runs.detailNotFoundDescription":
      "This Run no longer has details available to display.",
  },
  es: {
    "ui.runs.detailLoading": "Cargando detalles de la ejecución…",
    "ui.runs.detailLoadFailed":
      "Los detalles de la ejecución no están disponibles",
    "ui.runs.detailLoadFailedDescription":
      "No pudimos cargar los detalles de esta ejecución. Comprueba tu conexión e inténtalo de nuevo.",
    "ui.runs.detailRetry": "Reintentar",
    "ui.runs.detailNotFound": "No se encontraron los detalles de la ejecución",
    "ui.runs.detailNotFoundDescription":
      "Esta ejecución ya no tiene detalles disponibles para mostrar.",
  },
  hi: {
    "ui.runs.detailLoading": "रन विवरण लोड हो रहे हैं…",
    "ui.runs.detailLoadFailed": "रन विवरण उपलब्ध नहीं हैं",
    "ui.runs.detailLoadFailedDescription":
      "हम इस रन का विवरण लोड नहीं कर सके। अपना कनेक्शन जाँचें और फिर कोशिश करें।",
    "ui.runs.detailRetry": "फिर से कोशिश करें",
    "ui.runs.detailNotFound": "रन विवरण नहीं मिले",
    "ui.runs.detailNotFoundDescription":
      "इस रन के पास दिखाने के लिए अब कोई विवरण उपलब्ध नहीं है।",
  },
  he: {
    "ui.runs.detailLoading": "פרטי ההרצה נטענים…",
    "ui.runs.detailLoadFailed": "פרטי ההרצה אינם זמינים",
    "ui.runs.detailLoadFailedDescription":
      "לא הצלחנו לטעון את פרטי ההרצה. אפשר לבדוק את החיבור ולנסות שוב.",
    "ui.runs.detailRetry": "ניסיון חוזר",
    "ui.runs.detailNotFound": "פרטי ההרצה לא נמצאו",
    "ui.runs.detailNotFoundDescription":
      "להרצה הזו אין עוד פרטים זמינים להצגה.",
  },
} as const;

export type RunDetailResourceStateTranslationKey =
  keyof typeof RUN_DETAIL_RESOURCE_STATE_TRANSLATIONS.en;
