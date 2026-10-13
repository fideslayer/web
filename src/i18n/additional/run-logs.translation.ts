// cspell:disable
export const RUN_LOGS_TRANSLATIONS = {
  en: {
    "ui.runLogs.search": "Search run logs",
    "ui.runLogs.description":
      "Filter loaded log entries by text, ignoring case. Matching entries are shown in full.",
    "ui.runLogs.count": "Showing {visible} of {total} log entries",
    "ui.runLogs.noMatches":
      "No log entries match this search. Clear the search to see all loaded logs.",
    "ui.runLogs.empty": "No log entries are available for this run yet.",
    "ui.runLogs.clear": "Clear log search",
    "ui.runLogs.download": "Download matching logs",
    "ui.runLogs.downloadInitiated":
      "Download started. Check your browser's download location.",
    "ui.runLogs.downloadFailed":
      "The download could not be started. Try again.",
  },
  es: {
    "ui.runLogs.search": "Buscar en los registros de ejecución",
    "ui.runLogs.description":
      "Filtra las entradas cargadas por texto, sin distinguir mayúsculas. Las entradas coincidentes se muestran completas.",
    "ui.runLogs.count": "Mostrando {visible} de {total} entradas de registro",
    "ui.runLogs.noMatches":
      "Ninguna entrada coincide con esta búsqueda. Borra la búsqueda para ver todos los registros cargados.",
    "ui.runLogs.empty":
      "Todavía no hay entradas de registro para esta ejecución.",
    "ui.runLogs.clear": "Borrar búsqueda de registros",
    "ui.runLogs.download": "Descargar registros coincidentes",
    "ui.runLogs.downloadInitiated":
      "La descarga se inició. Consulta la ubicación de descargas de tu navegador.",
    "ui.runLogs.downloadFailed":
      "No se pudo iniciar la descarga. Inténtalo de nuevo.",
  },
  he: {
    "ui.runLogs.search": "חיפוש ביומני הריצה",
    "ui.runLogs.description":
      "סינון רשומות שנטענו לפי טקסט, ללא הבחנה בין אותיות גדולות לקטנות. רשומות תואמות מוצגות במלואן.",
    "ui.runLogs.count": "מוצגות {visible} מתוך {total} רשומות יומן",
    "ui.runLogs.noMatches":
      "אין רשומות יומן התואמות לחיפוש. יש לנקות את החיפוש כדי לראות את כל היומנים שנטענו.",
    "ui.runLogs.empty": "עדיין אין רשומות יומן זמינות לריצה זו.",
    "ui.runLogs.clear": "ניקוי החיפוש ביומנים",
    "ui.runLogs.download": "הורדת יומנים תואמים",
    "ui.runLogs.downloadInitiated":
      "ההורדה התחילה. יש לבדוק את מיקום ההורדות בדפדפן.",
    "ui.runLogs.downloadFailed": "לא ניתן היה להתחיל את ההורדה. יש לנסות שוב.",
  },
  hi: {
    "ui.runLogs.search": "रन लॉग खोजें",
    "ui.runLogs.description":
      "लोड की गई प्रविष्टियों को टेक्स्ट से छाँटें, बड़े और छोटे अक्षरों में अंतर किए बिना। मेल खाने वाली प्रविष्टियाँ पूरी दिखाई जाती हैं।",
    "ui.runLogs.count":
      "{total} में से {visible} लॉग प्रविष्टियाँ दिखाई जा रही हैं",
    "ui.runLogs.noMatches":
      "इस खोज से कोई लॉग प्रविष्टि मेल नहीं खाती। सभी लोड किए गए लॉग देखने के लिए खोज साफ़ करें।",
    "ui.runLogs.empty": "इस रन के लिए अभी कोई लॉग प्रविष्टि उपलब्ध नहीं है।",
    "ui.runLogs.clear": "लॉग खोज साफ़ करें",
    "ui.runLogs.download": "मिलते-जुलते लॉग डाउनलोड करें",
    "ui.runLogs.downloadInitiated":
      "डाउनलोड शुरू हो गया है। अपने ब्राउज़र का डाउनलोड स्थान देखें।",
    "ui.runLogs.downloadFailed": "डाउनलोड शुरू नहीं हो सका। फिर से कोशिश करें।",
  },
} as const;

export type RunLogsTranslationKey = keyof typeof RUN_LOGS_TRANSLATIONS.en;
