export const FLOW_VERSION_HISTORY_TRANSLATIONS = {
  en: {
    "ui.flow.versionHistory": "Version history",
    "ui.flow.versionHistoryDescription":
      "Immutable versions created from this Flow.",
    "ui.flow.versionHistoryLoading": "Loading version history…",
    "ui.flow.versionHistoryLoadFailed": "Version history could not be loaded",
    "ui.flow.versionHistoryLoadFailedDescription":
      "The version history is unavailable right now.",
    "ui.flow.versionHistoryRetry": "Try again",
    "ui.flow.versionHistoryEmpty": "No versions have been created yet.",
    "ui.flow.versionNumber": "Version {{version}}",
    "ui.flow.versionCreatedAt": "Created {{createdAt}}",
  },
  hi: {
    "ui.flow.versionHistory": "संस्करण इतिहास",
    "ui.flow.versionHistoryDescription":
      "इस फ़्लो से बनाए गए अपरिवर्तनीय संस्करण।",
    "ui.flow.versionHistoryLoading": "संस्करण इतिहास लोड हो रहा है…",
    "ui.flow.versionHistoryLoadFailed": "संस्करण इतिहास लोड नहीं हो सका",
    "ui.flow.versionHistoryLoadFailedDescription":
      "संस्करण इतिहास अभी उपलब्ध नहीं है।",
    "ui.flow.versionHistoryRetry": "फिर से कोशिश करें",
    "ui.flow.versionHistoryEmpty": "अभी तक कोई संस्करण नहीं बनाया गया है।",
    "ui.flow.versionNumber": "संस्करण {{version}}",
    "ui.flow.versionCreatedAt": "बनाया गया {{createdAt}}",
  },
  es: {
    "ui.flow.versionHistory": "Historial de versiones",
    "ui.flow.versionHistoryDescription":
      "Versiones inmutables creadas a partir de este flujo.",
    "ui.flow.versionHistoryLoading": "Cargando el historial de versiones…",
    "ui.flow.versionHistoryLoadFailed":
      "No se pudo cargar el historial de versiones",
    "ui.flow.versionHistoryLoadFailedDescription":
      "El historial de versiones no está disponible en este momento.",
    "ui.flow.versionHistoryRetry": "Intentar de nuevo",
    "ui.flow.versionHistoryEmpty": "Todavía no se han creado versiones.",
    "ui.flow.versionNumber": "Versión {{version}}",
    "ui.flow.versionCreatedAt": "Creado {{createdAt}}",
  },
  he: {
    "ui.flow.versionHistory": "היסטוריית גרסאות",
    "ui.flow.versionHistoryDescription": "גרסאות קבועות שנוצרו מה-Flow הזה.",
    "ui.flow.versionHistoryLoading": "טוען היסטוריית גרסאות…",
    "ui.flow.versionHistoryLoadFailed": "לא ניתן לטעון את היסטוריית הגרסאות",
    "ui.flow.versionHistoryLoadFailedDescription":
      "היסטוריית הגרסאות אינה זמינה כרגע.",
    "ui.flow.versionHistoryRetry": "נסו שוב",
    "ui.flow.versionHistoryEmpty": "עדיין לא נוצרו גרסאות.",
    "ui.flow.versionNumber": "גרסה {{version}}",
    "ui.flow.versionCreatedAt": "נוצרה {{createdAt}}",
  },
} as const;

export type FlowVersionHistoryTranslationKey =
  keyof typeof FLOW_VERSION_HISTORY_TRANSLATIONS.en;
