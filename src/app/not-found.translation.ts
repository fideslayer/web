// cspell:disable
export const NOT_FOUND_TRANSLATIONS = {
  en: {
    "app.notFound.title": "Page not found",
    "app.notFound.error": "Error",
    "app.notFound.systems": "Your systems",
    "app.notFound.runs": "All runs",
  },
  es: {
    "app.notFound.title": "Página no encontrada",
    "app.notFound.error": "Error",
    "app.notFound.systems": "Tus sistemas",
    "app.notFound.runs": "Todas las ejecuciones",
  },
  he: {
    "app.notFound.title": "הדף לא נמצא",
    "app.notFound.error": "שגיאה",
    "app.notFound.systems": "המערכות שלך",
    "app.notFound.runs": "כל הריצות",
  },
  hi: {
    "app.notFound.title": "पेज नहीं मिला",
    "app.notFound.error": "त्रुटि",
    "app.notFound.systems": "आपके सिस्टम",
    "app.notFound.runs": "सभी रन",
  },
} as const;

export type NotFoundTranslationKey =
  keyof (typeof NOT_FOUND_TRANSLATIONS)["en"];
