// cspell:disable
export const NOT_FOUND_TRANSLATIONS = {
  en: {
    "app.notFound.eyebrow": "FidesLayer workspace",
    "app.notFound.title": "Page not found",
    "app.notFound.description":
      "The page you're looking for doesn't exist or the link may be broken. Check the address, or return to your workspace home.",
    "app.notFound.backHome": "Back to home",
  },
  es: {
    "app.notFound.eyebrow": "Workspace de FidesLayer",
    "app.notFound.title": "Página no encontrada",
    "app.notFound.description":
      "La página que buscas no existe o el enlace puede estar roto. Comprueba la dirección o vuelve al inicio de tu workspace.",
    "app.notFound.backHome": "Volver al inicio",
  },
  he: {
    "app.notFound.eyebrow": "סביבת עבודה של FidesLayer",
    "app.notFound.title": "הדף לא נמצא",
    "app.notFound.description":
      "הדף שמחפשים אינו קיים או שהקישור עשוי להיות שבור. בדוק/י את הכתובת, או חזרה לדף הבית של סביבת העבודה.",
    "app.notFound.backHome": "חזרה לדף הבית",
  },
  hi: {
    "app.notFound.eyebrow": "FidesLayer कार्यक्षेत्र",
    "app.notFound.title": "पेज नहीं मिला",
    "app.notFound.description":
      "जिस पेज को आप खोज रहे हैं वह मौजूद नहीं है, या लिंक टूटा हो सकता है। पता जाँचें, या अपने कार्यक्षेत्र होम पर लौटें।",
    "app.notFound.backHome": "होम पर वापस जाएं",
  },
} as const;

export type NotFoundTranslationKey =
  keyof (typeof NOT_FOUND_TRANSLATIONS)["en"];
