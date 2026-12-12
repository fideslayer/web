// cspell:disable

export const FLOW_REPORT_RECOVERY_TRANSLATIONS = {
  en: {
    "ui.flow.reportsUnavailable": "Reports are unavailable",
    "ui.flow.reportsUnavailableDescription":
      "Existing Report selections are preserved until the Reports for this System can be loaded.",
    "ui.flow.reportsRetry": "Retry loading Reports",
  },
  hi: {
    "ui.flow.reportsUnavailable": "रिपोर्ट उपलब्ध नहीं हैं",
    "ui.flow.reportsUnavailableDescription":
      "मौजूदा रिपोर्ट चयन तब तक सुरक्षित रखे जाते हैं जब तक इस सिस्टम की रिपोर्ट लोड नहीं हो जातीं।",
    "ui.flow.reportsRetry": "रिपोर्ट फिर से लोड करें",
  },
  es: {
    "ui.flow.reportsUnavailable": "Los informes no están disponibles",
    "ui.flow.reportsUnavailableDescription":
      "Las selecciones de informes existentes se conservan hasta que puedan cargarse los informes de este sistema.",
    "ui.flow.reportsRetry": "Reintentar cargar informes",
  },
  he: {
    "ui.flow.reportsUnavailable": "הדוחות אינם זמינים",
    "ui.flow.reportsUnavailableDescription":
      "בחירות הדוחות הקיימות נשמרות עד שניתן יהיה לטעון את דוחות המערכת הזו.",
    "ui.flow.reportsRetry": "נסה שוב לטעון דוחות",
  },
} as const;

export type FlowReportRecoveryTranslationKey =
  keyof typeof FLOW_REPORT_RECOVERY_TRANSLATIONS.en;
