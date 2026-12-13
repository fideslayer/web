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
} as const;

export type ReviewTranslationKey = keyof typeof REVIEW_TRANSLATIONS.en;
