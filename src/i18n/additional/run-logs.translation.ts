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
    "ui.runLogs.copy": "Copy visible logs",
    "ui.runLogs.copying": "Copying visible logs",
    "ui.runLogs.copied": "Visible log entries copied to clipboard.",
    "ui.runLogs.unavailable": "Could not copy visible logs. Try again.",
    "ui.runLogs.retryCopy": "Retry copying visible logs",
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
    "ui.runLogs.copy": "Copiar registros visibles",
    "ui.runLogs.copying": "Copiando registros visibles",
    "ui.runLogs.copied":
      "Las entradas de registro visibles se copiaron al portapapeles.",
    "ui.runLogs.unavailable":
      "No se pudieron copiar los registros visibles. Inténtalo de nuevo.",
    "ui.runLogs.retryCopy": "Reintentar copiar los registros visibles",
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
    "ui.runLogs.copy": "העתקת יומנים גלויים",
    "ui.runLogs.copying": "העתקת יומנים גלויים",
    "ui.runLogs.copied": "רשומות היומן הגלויות הועתקו ללוח.",
    "ui.runLogs.unavailable":
      "לא ניתן להעתיק את היומנים הגלויים. יש לנסות שוב.",
    "ui.runLogs.retryCopy": "ניסיון נוסף להעתקת היומנים הגלויים",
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
    "ui.runLogs.copy": "दिखाई दे रहे लॉग कॉपी करें",
    "ui.runLogs.copying": "दिखाई दे रहे लॉग कॉपी किए जा रहे हैं",
    "ui.runLogs.copied":
      "दिखाई दे रही लॉग प्रविष्टियाँ क्लिपबोर्ड पर कॉपी हो गईं।",
    "ui.runLogs.unavailable":
      "दिखाई दे रहे लॉग कॉपी नहीं किए जा सके। फिर से कोशिश करें।",
    "ui.runLogs.retryCopy": "दिखाई दे रहे लॉग फिर से कॉपी करें",
  },
} as const;

export type RunLogsTranslationKey = keyof typeof RUN_LOGS_TRANSLATIONS.en;
