// cspell:disable
import { RUN_HISTORY_ARCHIVE_TRANSLATIONS } from "./run-history-archive.translation";

export const RUN_HISTORY_TRANSLATIONS = {
  en: {
    ...RUN_HISTORY_ARCHIVE_TRANSLATIONS.en,
    "ui.system.allEnvironments": "All environments",
    "ui.system.allReviewDecisions": "All review decisions",
    "ui.system.clearRunFilters": "Clear filters",
    "ui.system.filterAttentionRequired": "Show only Runs needing attention",
    "ui.system.filterCreatedAfter": "Created on or after (UTC)",
    "ui.system.filterCreatedBefore": "Created on or before (UTC)",
    "ui.system.filterEnvironment": "Environment",
    "ui.system.filterReviewDecision": "Human review",
    "ui.system.noEnvironment": "No environment selected",
    "ui.system.runHistoryCopyLink": "Copy link",
    "ui.system.runHistoryLinkCopied": "Link copied to clipboard.",
    "ui.system.runHistoryLinkCopyUnavailable":
      "Copying isn't available in this browser. Copy the address bar URL instead.",
    "ui.system.runHistoryExport": "Download CSV",
    "ui.system.runHistoryLoading": "Loading Run history…",
    "ui.system.runHistoryInvalidDateRange":
      "The end date must be the same as or later than the start date.",
    "ui.system.runHistoryLoadFailed": "Run history could not be loaded",
    "ui.system.runHistoryEmpty":
      "No Runs have been recorded for this System yet.",
    "ui.system.runHistoryAttentionOnly":
      "Showing Runs that need attention: blocked or failed.",
    "ui.system.runHistoryNoMatches": "No Runs match the selected filters.",
    "ui.system.runHistoryPage": "Page {page}",
    "ui.system.runHistoryRetry": "Try again",
    "ui.system.runHistoryPagination": "Run history pages",
    "ui.system.runHistoryResults":
      "Showing {count} Runs — page {page} of {pageCount}",
    "ui.system.runHistoryStartRun": "Start a Run",
    "ui.system.unreviewed": "Not reviewed",
  },
  hi: {
    ...RUN_HISTORY_ARCHIVE_TRANSLATIONS.hi,
    "ui.system.allEnvironments": "सभी परिवेश",
    "ui.system.allReviewDecisions": "सभी समीक्षा निर्णय",
    "ui.system.clearRunFilters": "फ़िल्टर साफ़ करें",
    "ui.system.filterAttentionRequired": "केवल ध्यान देने योग्य रन दिखाएं",
    "ui.system.filterCreatedAfter": "इस तारीख पर या उसके बाद बनाया गया (UTC)",
    "ui.system.filterCreatedBefore": "इस तारीख पर या उससे पहले बनाया गया (UTC)",
    "ui.system.filterEnvironment": "परिवेश",
    "ui.system.filterReviewDecision": "मानव समीक्षा",
    "ui.system.noEnvironment": "कोई परिवेश चयनित नहीं है",
    "ui.system.runHistoryCopyLink": "लिंक कॉपी करें",
    "ui.system.runHistoryLinkCopied": "लिंक क्लिपबोर्ड पर कॉपी हो गया।",
    "ui.system.runHistoryLinkCopyUnavailable":
      "इस ब्राउज़र में कॉपी करना उपलब्ध नहीं है। इसके बजाय एड्रेस बार URL कॉपी करें।",
    "ui.system.runHistoryExport": "CSV डाउनलोड करें",
    "ui.system.runHistoryLoading": "रन इतिहास लोड हो रहा है…",
    "ui.system.runHistoryInvalidDateRange":
      "समाप्ति तिथि आरंभ तिथि के समान या उसके बाद होनी चाहिए।",
    "ui.system.runHistoryLoadFailed": "रन इतिहास लोड नहीं हो सका",
    "ui.system.runHistoryEmpty":
      "इस सिस्टम के लिए अभी तक कोई रन रिकॉर्ड नहीं किया गया है।",
    "ui.system.runHistoryAttentionOnly":
      "ध्यान देने योग्य रन दिखाए जा रहे हैं: अवरोधित या विफल।",
    "ui.system.runHistoryNoMatches": "चुने गए फ़िल्टर से कोई रन मेल नहीं खाता।",
    "ui.system.runHistoryPage": "पृष्ठ {page}",
    "ui.system.runHistoryRetry": "फिर से कोशिश करें",
    "ui.system.runHistoryPagination": "रन इतिहास पृष्ठ",
    "ui.system.runHistoryResults":
      "{count} रन दिखाए जा रहे हैं — पृष्ठ {page} / {pageCount}",
    "ui.system.runHistoryStartRun": "रन शुरू करें",
    "ui.system.unreviewed": "समीक्षा नहीं की गई",
  },
  es: {
    ...RUN_HISTORY_ARCHIVE_TRANSLATIONS.es,
    "ui.system.allEnvironments": "Todos los entornos",
    "ui.system.allReviewDecisions": "Todas las decisiones de revisión",
    "ui.system.clearRunFilters": "Borrar filtros",
    "ui.system.filterAttentionRequired":
      "Mostrar solo las ejecuciones que requieren atención",
    "ui.system.filterCreatedAfter": "Creado el día o después (UTC)",
    "ui.system.filterCreatedBefore": "Creado el día o antes (UTC)",
    "ui.system.filterEnvironment": "Entorno",
    "ui.system.filterReviewDecision": "Revisión humana",
    "ui.system.noEnvironment": "No se ha seleccionado ningún entorno",
    "ui.system.runHistoryCopyLink": "Copiar enlace",
    "ui.system.runHistoryLinkCopied": "Enlace copiado al portapapeles.",
    "ui.system.runHistoryLinkCopyUnavailable":
      "Copiar no está disponible en este navegador. Copia la URL de la barra de direcciones en su lugar.",
    "ui.system.runHistoryExport": "Descargar CSV",
    "ui.system.runHistoryLoading": "Cargando el historial de ejecuciones…",
    "ui.system.runHistoryInvalidDateRange":
      "La fecha de finalización debe ser igual o posterior a la fecha de inicio.",
    "ui.system.runHistoryLoadFailed":
      "No se pudo cargar el historial de ejecuciones",
    "ui.system.runHistoryEmpty":
      "Todavía no se han registrado ejecuciones para este sistema.",
    "ui.system.runHistoryAttentionOnly":
      "Mostrando ejecuciones que requieren atención: bloqueadas o fallidas.",
    "ui.system.runHistoryNoMatches":
      "Ninguna ejecución coincide con los filtros seleccionados.",
    "ui.system.runHistoryPage": "Página {page}",
    "ui.system.runHistoryRetry": "Intentar de nuevo",
    "ui.system.runHistoryPagination": "Páginas del historial de ejecuciones",
    "ui.system.runHistoryResults":
      "Mostrando {count} ejecuciones — página {page} de {pageCount}",
    "ui.system.runHistoryStartRun": "Iniciar una ejecución",
    "ui.system.unreviewed": "Sin revisión",
  },
  he: {
    ...RUN_HISTORY_ARCHIVE_TRANSLATIONS.he,
    "ui.system.allEnvironments": "כל הסביבות",
    "ui.system.allReviewDecisions": "כל החלטות הסקירה",
    "ui.system.clearRunFilters": "ניקוי מסננים",
    "ui.system.filterAttentionRequired": "הצגת הרצות הדורשות תשומת לב בלבד",
    "ui.system.filterCreatedAfter": "נוצר בתאריך זה או אחריו (UTC)",
    "ui.system.filterCreatedBefore": "נוצר בתאריך זה או לפניו (UTC)",
    "ui.system.filterEnvironment": "סביבה",
    "ui.system.filterReviewDecision": "סקירה אנושית",
    "ui.system.noEnvironment": "לא נבחרה סביבה",
    "ui.system.runHistoryCopyLink": "העתקת קישור",
    "ui.system.runHistoryLinkCopied": "הקישור הועתק ללוח.",
    "ui.system.runHistoryLinkCopyUnavailable":
      "העתקה אינה זמינה בדפדפן זה. יש להעתיק את כתובת ה-URL משורת הכתובת במקום זאת.",
    "ui.system.runHistoryExport": "הורדת CSV",
    "ui.system.runHistoryLoading": "היסטוריית ההרצות נטענת…",
    "ui.system.runHistoryInvalidDateRange":
      "תאריך הסיום חייב להיות זהה לתאריך ההתחלה או מאוחר ממנו.",
    "ui.system.runHistoryLoadFailed": "לא ניתן היה לטעון את היסטוריית ההרצות",
    "ui.system.runHistoryEmpty": "עדיין לא תועדה אף הרצה עבור המערכת הזו.",
    "ui.system.runHistoryAttentionOnly":
      "מוצגות הרצות הדורשות תשומת לב: חסומות או שנכשלו.",
    "ui.system.runHistoryNoMatches": "אין הרצות התואמות למסננים שנבחרו.",
    "ui.system.runHistoryPage": "עמוד {page}",
    "ui.system.runHistoryRetry": "ניסיון חוזר",
    "ui.system.runHistoryPagination": "עמודי היסטוריית ההרצות",
    "ui.system.runHistoryResults":
      "מוצגות {count} הרצות — עמוד {page} מתוך {pageCount}",
    "ui.system.runHistoryStartRun": "התחלת הרצה",
    "ui.system.unreviewed": "לא נסקר",
  },
} as const;

export type RunHistoryTranslationKey = keyof typeof RUN_HISTORY_TRANSLATIONS.en;
