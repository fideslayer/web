// cspell:disable
export const NOT_FOUND_TRANSLATIONS = {
  en: {
    "app.notFound.title": "Page not found",
    "app.notFound.error": "Error",
    "app.notFound.systems": "Your systems",
    "app.notFound.runs": "All runs",
  },
} as const;

export type NotFoundTranslationKey =
  keyof (typeof NOT_FOUND_TRANSLATIONS)["en"];
