// cspell:disable

export const RELEASE_REVIEW_RESOURCE_STATE_TRANSLATIONS = {
  en: {
    "ui.releaseReview.loading": "Loading release review…",
    "ui.releaseReview.loadFailed": "Release review could not be loaded",
    "ui.releaseReview.retry": "Try again",
  },
  es: {
    "ui.releaseReview.loading": "Cargando la revisión de la versión…",
    "ui.releaseReview.loadFailed":
      "No se pudo cargar la revisión de la versión",
    "ui.releaseReview.retry": "Intentar de nuevo",
  },
  he: {
    "ui.releaseReview.loading": "סקירת השחרור נטענת…",
    "ui.releaseReview.loadFailed": "לא ניתן היה לטעון את סקירת השחרור",
    "ui.releaseReview.retry": "ניסיון חוזר",
  },
  hi: {
    "ui.releaseReview.loading": "रिलीज़ समीक्षा लोड हो रही है…",
    "ui.releaseReview.loadFailed": "रिलीज़ समीक्षा लोड नहीं हो सकी",
    "ui.releaseReview.retry": "फिर कोशिश करें",
  },
} as const;

export type ReleaseReviewResourceStateTranslationKey =
  keyof (typeof RELEASE_REVIEW_RESOURCE_STATE_TRANSLATIONS)["en"];
