// cspell:disable

export const RELEASE_REVIEW_RESOURCE_STATE_TRANSLATIONS = {
  en: {
    "ui.releaseReview.loading": "Loading release review…",
    "ui.releaseReview.loadFailed": "Release review could not be loaded",
    "ui.releaseReview.loadFailedDescription":
      "Check your connection and try again. Your release data has not changed.",
    "ui.releaseReview.retry": "Try again",
  },
  es: {
    "ui.releaseReview.loading": "Cargando la revisión de la versión…",
    "ui.releaseReview.loadFailed":
      "No se pudo cargar la revisión de la versión",
    "ui.releaseReview.loadFailedDescription":
      "Comprueba tu conexión e inténtalo de nuevo. Los datos de la versión no han cambiado.",
    "ui.releaseReview.retry": "Intentar de nuevo",
  },
  he: {
    "ui.releaseReview.loading": "סקירת השחרור נטענת…",
    "ui.releaseReview.loadFailed": "לא ניתן היה לטעון את סקירת השחרור",
    "ui.releaseReview.loadFailedDescription":
      "יש לבדוק את החיבור ולנסות שוב. נתוני השחרור לא השתנו.",
    "ui.releaseReview.retry": "ניסיון חוזר",
  },
  hi: {
    "ui.releaseReview.loading": "रिलीज़ समीक्षा लोड हो रही है…",
    "ui.releaseReview.loadFailed": "रिलीज़ समीक्षा लोड नहीं हो सकी",
    "ui.releaseReview.loadFailedDescription":
      "अपना कनेक्शन जाँचें और फिर कोशिश करें। आपके रिलीज़ डेटा में कोई बदलाव नहीं हुआ है।",
    "ui.releaseReview.retry": "फिर कोशिश करें",
  },
} as const;

export type ReleaseReviewResourceStateTranslationKey =
  keyof (typeof RELEASE_REVIEW_RESOURCE_STATE_TRANSLATIONS)["en"];
