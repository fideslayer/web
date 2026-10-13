// cspell:disable
export const RUN_LOGS_TRANSLATIONS = {
  en: {
    "ui.runLogs.search": "Search run logs",
    "ui.runLogs.description":
      "Filter loaded entries by text. Severity matches English error or warning keywords, not structured log levels. Matching entries are shown in full.",
    "ui.runLogs.severity": "Severity",
    "ui.runLogs.severity.all": "All entries",
    "ui.runLogs.severity.error": "Errors",
    "ui.runLogs.severity.warning": "Warnings",
    "ui.runLogs.count": "Showing {visible} of {total} log entries",
    "ui.runLogs.noMatches":
      "No log entries match these filters. Clear the filters to see all loaded logs.",
    "ui.runLogs.empty": "No log entries are available for this run yet.",
    "ui.runLogs.clear": "Clear log filters",
  },
  es: {
    "ui.runLogs.search": "Buscar en los registros de ejecución",
    "ui.runLogs.description":
      "Filtra las entradas cargadas por texto. La gravedad busca palabras de error o advertencia en inglés, no niveles estructurados. Las coincidencias se muestran completas.",
    "ui.runLogs.severity": "Gravedad",
    "ui.runLogs.severity.all": "Todas las entradas",
    "ui.runLogs.severity.error": "Errores",
    "ui.runLogs.severity.warning": "Advertencias",
    "ui.runLogs.count": "Mostrando {visible} de {total} entradas de registro",
    "ui.runLogs.noMatches":
      "Ninguna entrada coincide con estos filtros. Borra los filtros para ver todos los registros cargados.",
    "ui.runLogs.empty":
      "Todavía no hay entradas de registro para esta ejecución.",
    "ui.runLogs.clear": "Borrar filtros de registros",
  },
  he: {
    "ui.runLogs.search": "חיפוש ביומני הריצה",
    "ui.runLogs.description":
      "סינון רשומות שנטענו לפי טקסט. החומרה מזוהה לפי מילות שגיאה או אזהרה באנגלית, ולא לפי רמות יומן מובנות. רשומות תואמות מוצגות במלואן.",
    "ui.runLogs.severity": "חומרה",
    "ui.runLogs.severity.all": "כל הרשומות",
    "ui.runLogs.severity.error": "שגיאות",
    "ui.runLogs.severity.warning": "אזהרות",
    "ui.runLogs.count": "מוצגות {visible} מתוך {total} רשומות יומן",
    "ui.runLogs.noMatches":
      "אין רשומות יומן התואמות למסננים האלה. יש לנקות את המסננים כדי לראות את כל היומנים שנטענו.",
    "ui.runLogs.empty": "עדיין אין רשומות יומן זמינות לריצה זו.",
    "ui.runLogs.clear": "ניקוי מסנני היומנים",
  },
  hi: {
    "ui.runLogs.search": "रन लॉग खोजें",
    "ui.runLogs.description":
      "लोड की गई प्रविष्टियों को टेक्स्ट से छाँटें। गंभीरता अंग्रेज़ी त्रुटि या चेतावनी शब्दों से मिलाई जाती है, संरचित लॉग स्तरों से नहीं। मेल खाने वाली प्रविष्टियाँ पूरी दिखाई जाती हैं।",
    "ui.runLogs.severity": "गंभीरता",
    "ui.runLogs.severity.all": "सभी प्रविष्टियाँ",
    "ui.runLogs.severity.error": "त्रुटियाँ",
    "ui.runLogs.severity.warning": "चेतावनियाँ",
    "ui.runLogs.count":
      "{total} में से {visible} लॉग प्रविष्टियाँ दिखाई जा रही हैं",
    "ui.runLogs.noMatches":
      "इन फ़िल्टरों से कोई लॉग प्रविष्टि मेल नहीं खाती। सभी लोड किए गए लॉग देखने के लिए फ़िल्टर साफ़ करें।",
    "ui.runLogs.empty": "इस रन के लिए अभी कोई लॉग प्रविष्टि उपलब्ध नहीं है।",
    "ui.runLogs.clear": "लॉग फ़िल्टर साफ़ करें",
  },
} as const;

export type RunLogsTranslationKey = keyof typeof RUN_LOGS_TRANSLATIONS.en;
