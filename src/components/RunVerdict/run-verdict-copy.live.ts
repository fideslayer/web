import type { Locale } from "../../i18n/translation";

// Verdict links and live run facts. Lazy verdict modules only.
export type LiveCopy = {
  links: { label: string; report: string; notApplicable: string };
  facts: {
    latestStep: string;
    result: string;
    resultPending: string;
    trace: string;
    consoleLog: string;
    consoleErrors: string;
    toolCallsTokens: string;
  };
};

export const COPY_LIVE: Record<Locale, LiveCopy> = {
  en: {
    links: {
      label: "Related pages",
      report: "Run report",
      notApplicable: "Not-applicable reason",
    },
    facts: {
      latestStep: "Latest step",
      result: "Result",
      resultPending: "Pending",
      trace: "Trace recording",
      consoleLog: "Console log",
      consoleErrors: "{count} errors",
      toolCallsTokens: "Tool calls · tokens",
    },
  },
  hi: {
    links: {
      label: "संबंधित पृष्ठ",
      report: "रन रिपोर्ट",
      notApplicable: "लागू-नहीं कारण",
    },
    facts: {
      latestStep: "नवीनतम चरण",
      result: "परिणाम",
      resultPending: "लंबित",
      trace: "ट्रेस रिकॉर्डिंग",
      consoleLog: "कंसोल लॉग",
      consoleErrors: "{count} त्रुटियाँ",
      toolCallsTokens: "टूल कॉल · टोकन",
    },
  },
  es: {
    links: {
      label: "Páginas relacionadas",
      report: "Informe de ejecución",
      notApplicable: "Motivo de no aplicable",
    },
    facts: {
      latestStep: "Último paso",
      result: "Resultado",
      resultPending: "Pendiente",
      trace: "Grabación de traza",
      consoleLog: "Registro de consola",
      consoleErrors: "{count} errores",
      toolCallsTokens: "Llamadas a herramientas · tokens",
    },
  },
  he: {
    links: {
      label: "עמודים קשורים",
      report: "דוח הרצה",
      notApplicable: "סיבת לא רלוונטי",
    },
    facts: {
      latestStep: "שלב אחרון",
      result: "תוצאה",
      resultPending: "ממתין",
      trace: "הקלטת מעקב",
      consoleLog: "יומן קונסולה",
      consoleErrors: "{count} שגיאות",
      toolCallsTokens: "קריאות לכלים · טוקנים",
    },
  },
};
