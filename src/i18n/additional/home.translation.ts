// cspell:disable

export const HOME_TRANSLATIONS = {
  en: {
    "app.layout.dynamicDashboard": "Dynamic dashboard",
    "app.layout.dynamicDashboardEmpty":
      "Select a workspace and a System to view live readiness cards.",
    "ui.home.selectedSystem": "Selected System",
    "ui.home.selectedSystemDescription":
      "System owns Flows and Environments. Runs below are only the runs for this selected System.",
    "ui.home.selectedSystemUnavailable": "Selected System is unavailable",
    "ui.home.selectedSystemUnavailableDescription":
      "This System may have been removed or is no longer available to you. Return to your Systems to choose another one.",
    "ui.home.returnToSystems": "Return to Systems",
    "ui.home.loading": "Loading your System overview…",
    "ui.home.loadFailed": "Your System overview could not be loaded",
    "ui.home.loadFailedDescription":
      "Check your connection and try again. Your saved Systems, Flows, Reports, and Runs have not changed.",
    "ui.home.retry": "Try again",
  },
  hi: {
    "app.layout.dynamicDashboard": "डायनेमिक डैशबोर्ड",
    "app.layout.dynamicDashboardEmpty":
      "तैयारी की लाइव जानकारी देखने के लिए कार्यक्षेत्र और सिस्टम चुनें।",
    "ui.home.selectedSystem": "चयनित सिस्टम",
    "ui.home.selectedSystemDescription":
      "सिस्टम प्रवाह और वातावरण का स्वामी है। नीचे दिए गए रन केवल इस चयनित सिस्टम के लिए रन हैं।",
    "ui.home.selectedSystemUnavailable": "चयनित सिस्टम उपलब्ध नहीं है",
    "ui.home.selectedSystemUnavailableDescription":
      "यह सिस्टम हटाया गया हो सकता है या अब आपके लिए उपलब्ध नहीं है। दूसरा सिस्टम चुनने के लिए अपने सिस्टम पर लौटें।",
    "ui.home.returnToSystems": "सिस्टम पर लौटें",
    "ui.home.loading": "आपका सिस्टम अवलोकन लोड हो रहा है…",
    "ui.home.loadFailed": "आपका सिस्टम अवलोकन लोड नहीं हो सका",
    "ui.home.loadFailedDescription":
      "अपना कनेक्शन जाँचें और फिर कोशिश करें। आपके सहेजे गए सिस्टम, प्रवाह, रिपोर्ट और रन नहीं बदले हैं।",
    "ui.home.retry": "फिर कोशिश करें",
  },
  es: {
    "app.layout.dynamicDashboard": "Panel dinámico",
    "app.layout.dynamicDashboardEmpty":
      "Selecciona un espacio de trabajo y un sistema para ver su preparación.",
    "ui.home.selectedSystem": "Sistema seleccionado",
    "ui.home.selectedSystemDescription":
      "El sistema contiene los flujos y entornos. Las ejecuciones mostradas pertenecen solo a este sistema.",
    "ui.home.selectedSystemUnavailable":
      "El sistema seleccionado no está disponible",
    "ui.home.selectedSystemUnavailableDescription":
      "Este sistema puede haberse eliminado o ya no estar disponible para ti. Vuelve a tus sistemas para elegir otro.",
    "ui.home.returnToSystems": "Volver a sistemas",
    "ui.home.loading": "Cargando tu resumen de sistemas…",
    "ui.home.loadFailed": "No se pudo cargar tu resumen de sistemas",
    "ui.home.loadFailedDescription":
      "Comprueba tu conexión e inténtalo de nuevo. Tus sistemas, flujos, informes y ejecuciones guardados no han cambiado.",
    "ui.home.retry": "Intentar de nuevo",
  },
  he: {
    "app.layout.dynamicDashboard": "לוח בקרה דינמי",
    "app.layout.dynamicDashboardEmpty":
      "יש לבחור סביבת עבודה ומערכת כדי להציג נתוני מוכנות עדכניים.",
    "ui.home.selectedSystem": "מערכת נבחרת",
    "ui.home.selectedSystemDescription":
      "המערכת מכילה את הזרימות והסביבות. ההרצות המוצגות שייכות רק למערכת שנבחרה.",
    "ui.home.selectedSystemUnavailable": "המערכת שנבחרה אינה זמינה",
    "ui.home.selectedSystemUnavailableDescription":
      "ייתכן שהמערכת הוסרה או שאינה זמינה לך עוד. יש לחזור למערכות כדי לבחור מערכת אחרת.",
    "ui.home.returnToSystems": "חזרה למערכות",
    "ui.home.loading": "סקירת המערכות נטענת…",
    "ui.home.loadFailed": "לא ניתן היה לטעון את סקירת המערכות",
    "ui.home.loadFailedDescription":
      "יש לבדוק את החיבור ולנסות שוב. המערכות, הזרימות, הדוחות וההרצות השמורים לא השתנו.",
    "ui.home.retry": "ניסיון חוזר",
  },
} as const;

export type HomeTranslationKey = keyof typeof HOME_TRANSLATIONS.en;
