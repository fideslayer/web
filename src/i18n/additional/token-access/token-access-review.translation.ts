// cspell:disable

export const TOKEN_ACCESS_REVIEW_TRANSLATIONS = {
  en: {
    "ui.tokenAccess.reviewRequestedTitle": "Capabilities in this request",
  },
} as const;

export type TokenAccessReviewTranslationKey =
  keyof typeof TOKEN_ACCESS_REVIEW_TRANSLATIONS.en;
