// cspell:disable

export const SYSTEM_REPORTS_TRANSLATIONS = {
  en: {
    "ui.system.reportsLoading": "Loading reports…",
    "ui.system.reportsTitle": "Reports",
    "ui.system.reportsDescription":
      "Review the reusable checks available to Flows in this System.",
    "ui.system.reportsCreateFlow": "Create Flow",
    "ui.system.reportsUseInFlow": "Use in new Flow",
    "ui.system.reportsEmpty": "No Reports are configured for this System yet.",
    "ui.system.reportsLoadFailed": "Reports could not be loaded",
    "ui.system.reportsLoadFailedDescription":
      "Check your connection and try again. Your saved reports have not changed.",
    "ui.system.reportsRetry": "Try again",
  },
  hi: {
    "ui.system.reportsLoading": "रिपोर्ट लोड हो रही हैं…",
    "ui.system.reportsTitle": "रिपोर्ट",
    "ui.system.reportsDescription":
      "इस सिस्टम के फ्लो के लिए उपलब्ध पुन: प्रयोज्य जांचों की समीक्षा करें।",
    "ui.system.reportsCreateFlow": "फ्लो बनाएं",
    "ui.system.reportsUseInFlow": "नए फ्लो में उपयोग करें",
    "ui.system.reportsEmpty":
      "इस सिस्टम के लिए अभी कोई रिपोर्ट कॉन्फ़िगर नहीं है।",
    "ui.system.reportsLoadFailed": "रिपोर्ट लोड नहीं हो सकीं",
    "ui.system.reportsLoadFailedDescription":
      "अपना कनेक्शन जाँचें और फिर कोशिश करें। आपकी सहेजी गई रिपोर्ट नहीं बदली हैं।",
    "ui.system.reportsRetry": "फिर कोशिश करें",
  },
  es: {
    "ui.system.reportsLoading": "Cargando informes…",
    "ui.system.reportsTitle": "Informes",
    "ui.system.reportsDescription":
      "Revisa las comprobaciones reutilizables disponibles para los flujos de este sistema.",
    "ui.system.reportsCreateFlow": "Crear flujo",
    "ui.system.reportsUseInFlow": "Usar en un flujo nuevo",
    "ui.system.reportsEmpty":
      "Todavía no hay informes configurados para este sistema.",
    "ui.system.reportsLoadFailed": "No se pudieron cargar los informes",
    "ui.system.reportsLoadFailedDescription":
      "Comprueba tu conexión e inténtalo de nuevo. Tus informes guardados no han cambiado.",
    "ui.system.reportsRetry": "Intentar de nuevo",
  },
  he: {
    "ui.system.reportsLoading": "טוען דוחות…",
    "ui.system.reportsTitle": "דוחות",
    "ui.system.reportsDescription":
      "סקירה של הבדיקות החוזרות הזמינות לזרימות במערכת זו.",
    "ui.system.reportsCreateFlow": "יצירת זרימה",
    "ui.system.reportsUseInFlow": "שימוש בזרימה חדשה",
    "ui.system.reportsEmpty": "עדיין לא הוגדרו דוחות עבור מערכת זו.",
    "ui.system.reportsLoadFailed": "לא ניתן היה לטעון את הדוחות",
    "ui.system.reportsLoadFailedDescription":
      "יש לבדוק את החיבור ולנסות שוב. הדוחות השמורים לא השתנו.",
    "ui.system.reportsRetry": "ניסיון חוזר",
  },
} as const;

export type SystemReportsTranslationKey =
  keyof typeof SYSTEM_REPORTS_TRANSLATIONS.en;
