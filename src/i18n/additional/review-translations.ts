// cspell:disable

export const REVIEW_TRANSLATIONS = {
  en: {
    "ui.review.title": "Human review",
    "ui.review.marked": "Marked",
    "ui.review.at": "at",
    "ui.review.note": "Review note (optional)",
    "ui.review.accept": "Accept",
    "ui.review.exception": "Exception",
    "ui.review.exceptionLabel": "Exception decision",
    "ui.review.stopStartup": "Stop startup",
    "ui.review.stopRun": "Stop run",
  },
  es: {
    "ui.review.title": "Revisión humana",
    "ui.review.marked": "Marcado",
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
