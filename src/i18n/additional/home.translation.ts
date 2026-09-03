// cspell:disable

export const HOME_TRANSLATIONS = {
  en: {
    "ui.home.selectedSystem": "Selected System",
    "ui.home.selectedSystemDescription":
      "System owns Flows and Environments. Runs below are only the runs for this selected System.",
    "ui.home.loading": "Loading your System overview…",
    "ui.home.loadFailed": "Your System overview could not be loaded",
    "ui.home.loadFailedDescription":
      "Check your connection and try again. Your saved Systems, Flows, Reports, and Runs have not changed.",
    "ui.home.retry": "Try again",
  },
  hi: {
    "ui.home.selectedSystem": "चयनित सिस्टम",
    "ui.home.selectedSystemDescription":
      "सिस्टम प्रवाह और वातावरण का स्वामी है। नीचे दिए गए रन केवल इस चयनित सिस्टम के लिए रन हैं।",
    "ui.home.loading": "आपका सिस्टम अवलोकन लोड हो रहा है…",
    "ui.home.loadFailed": "आपका सिस्टम अवलोकन लोड नहीं हो सका",
    "ui.home.loadFailedDescription":
      "अपना कनेक्शन जाँचें और फिर कोशिश करें। आपके सहेजे गए सिस्टम, प्रवाह, रिपोर्ट और रन नहीं बदले हैं।",
    "ui.home.retry": "फिर कोशिश करें",
  },
  es: {
    "ui.home.selectedSystem": "Sistema seleccionado",
    "ui.home.selectedSystemDescription":
      "El sistema contiene los flujos y entornos. Las ejecuciones mostradas pertenecen solo a este sistema.",
    "ui.home.loading": "Cargando tu resumen de sistemas…",
    "ui.home.loadFailed": "No se pudo cargar tu resumen de sistemas",
    "ui.home.loadFailedDescription":
      "Comprueba tu conexión e inténtalo de nuevo. Tus sistemas, flujos, informes y ejecuciones guardados no han cambiado.",
    "ui.home.retry": "Intentar de nuevo",
  },
  he: {
    "ui.home.selectedSystem": "מערכת נבחרת",
    "ui.home.selectedSystemDescription":
      "המערכת מכילה את הזרימות והסביבות. ההרצות המוצגות שייכות רק למערכת שנבחרה.",
    "ui.home.loading": "סקירת המערכות נטענת…",
    "ui.home.loadFailed": "לא ניתן היה לטעון את סקירת המערכות",
    "ui.home.loadFailedDescription":
      "יש לבדוק את החיבור ולנסות שוב. המערכות, הזרימות, הדוחות וההרצות השמורים לא השתנו.",
    "ui.home.retry": "ניסיון חוזר",
  },
} as const;

export type HomeTranslationKey = keyof typeof HOME_TRANSLATIONS.en;
