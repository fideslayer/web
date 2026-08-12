import { literal } from "../../type-assertions";
// cspell:disable

export const HOME_TRANSLATIONS = literal({
  en: {
    "ui.home.selectedSystem": "Selected System",
    "ui.home.selectedSystemDescription":
      "System owns Flows and Environments. Runs below are only the runs for this selected System.",
  },
  hi: {
    "ui.home.selectedSystem": "चयनित सिस्टम",
    "ui.home.selectedSystemDescription":
      "सिस्टम प्रवाह और वातावरण का स्वामी है। नीचे दिए गए रन केवल इस चयनित सिस्टम के लिए रन हैं।",
  },
  es: {
    "ui.home.selectedSystem": "Sistema seleccionado",
    "ui.home.selectedSystemDescription":
      "El sistema contiene los flujos y entornos. Las ejecuciones mostradas pertenecen solo a este sistema.",
  },
  he: {
    "ui.home.selectedSystem": "מערכת נבחרת",
    "ui.home.selectedSystemDescription":
      "המערכת מכילה את הזרימות והסביבות. ההרצות המוצגות שייכות רק למערכת שנבחרה.",
  },
});

export type HomeTranslationKey = keyof typeof HOME_TRANSLATIONS.en;
