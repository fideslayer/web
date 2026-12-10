// cspell:disable

export const REVIEW_TRANSLATIONS = {
  en: {
    "ui.review.title": "Human review",
    "ui.review.marked": "Marked",
    "ui.review.viaAgent": "via agent",
    "ui.review.at": "at",
    "ui.review.note": "Review note (optional)",
    "ui.review.accept": "Accept",
    "ui.review.exception": "Exception",
    "ui.review.exceptionLabel": "Exception decision",
    "ui.review.stopStartup": "Stop startup",
    "ui.review.stopRun": "Stop run",
  },
  hi: {
    "ui.review.title": "मानव समीक्षा",
    "ui.review.marked": "चिन्हित",
    "ui.review.viaAgent": "एजेंट के ज़रिए",
    "ui.review.at": "पर",
    "ui.review.note": "समीक्षा नोट (वैकल्पिक)",
    "ui.review.accept": "स्वीकार करना",
    "ui.review.exception": "अपवाद",
    "ui.review.exceptionLabel": "अपवाद निर्णय",
    "ui.review.stopStartup": "स्टार्टअप बंद करो",
    "ui.review.stopRun": "भागना बंद करो",
  },
  es: {
    "ui.review.title": "Revisión humana",
    "ui.review.marked": "Marcado",
    "ui.review.viaAgent": "vía agente",
    "ui.review.at": "a las",
    "ui.review.note": "Nota de revisión (opcional)",
    "ui.review.accept": "Aceptar",
    "ui.review.exception": "Excepción",
    "ui.review.exceptionLabel": "Decisión de excepción",
    "ui.review.stopStartup": "Detener inicio",
    "ui.review.stopRun": "Detener ejecución",
  },
  he: {
    "ui.review.title": "סקירה אנושית",
    "ui.review.marked": "סומן",
    "ui.review.viaAgent": "דרך סוכן",
    "ui.review.at": "בשעה",
    "ui.review.note": "הערת סקירה (אופציונלי)",
    "ui.review.accept": "אישור",
    "ui.review.exception": "חריגה",
    "ui.review.exceptionLabel": "החלטת חריגה",
    "ui.review.stopStartup": "עצירת אתחול",
    "ui.review.stopRun": "עצירת הרצה",
  },
} as const;

export type ReviewTranslationKey = keyof typeof REVIEW_TRANSLATIONS.en;
