// cspell:disable

export const TOKEN_ACCESS_REVIEW_TRANSLATIONS = {
  en: {
    "ui.tokenAccess.reviewRequestedTitle": "Capabilities in this request",
  },
  es: {
    "ui.tokenAccess.reviewRequestedTitle": "Capacidades en esta solicitud",
  },
  he: {
    "ui.tokenAccess.reviewRequestedTitle": "יכולות בבקשה זו",
  },
  hi: {
    "ui.tokenAccess.reviewRequestedTitle": "इस अनुरोध में क्षमताएँ",
  },
} as const;

export type TokenAccessReviewTranslationKey =
  keyof typeof TOKEN_ACCESS_REVIEW_TRANSLATIONS.en;
