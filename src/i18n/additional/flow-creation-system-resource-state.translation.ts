// cspell:disable

export const FLOW_CREATION_SYSTEM_RESOURCE_STATE_TRANSLATIONS = {
  en: {
    "ui.flow.creationSystemMissing": "System is no longer available",
    "ui.flow.creationSystemMissingDescription":
      "This Flow can no longer be created for the selected System. Return to the System and choose an available destination.",
  },
  hi: {
    "ui.flow.creationSystemMissing": "सिस्टम अब उपलब्ध नहीं है",
    "ui.flow.creationSystemMissingDescription":
      "चुने गए सिस्टम के लिए यह Flow अब नहीं बनाया जा सकता। सिस्टम पर वापस जाएँ और उपलब्ध गंतव्य चुनें।",
  },
  es: {
    "ui.flow.creationSystemMissing": "El sistema ya no está disponible",
    "ui.flow.creationSystemMissingDescription":
      "Este flujo ya no se puede crear para el sistema seleccionado. Vuelve al sistema y elige un destino disponible.",
  },
  he: {
    "ui.flow.creationSystemMissing": "המערכת אינה זמינה עוד",
    "ui.flow.creationSystemMissingDescription":
      "לא ניתן עוד ליצור את ה-Flow עבור המערכת שנבחרה. חזרו למערכת ובחרו יעד זמין.",
  },
} as const;

export type FlowCreationSystemResourceStateTranslationKey =
  keyof typeof FLOW_CREATION_SYSTEM_RESOURCE_STATE_TRANSLATIONS.en;
