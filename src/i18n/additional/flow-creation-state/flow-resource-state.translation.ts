// cspell:disable

export const FLOW_RESOURCE_STATE_TRANSLATIONS = {
  en: {
    "ui.flow.diagramEmpty": "No diagram has been saved for this Flow.",
    "ui.flow.loadFailed": "Flow could not be loaded",
    "ui.flow.loadFailedDescription":
      "The Flow editor is unavailable right now. Retry to load it again.",
    "ui.flow.retry": "Retry loading Flow",
    "ui.flow.notFoundDescription":
      "This Flow is no longer available. Return to Flows and select another Flow.",
  },
} as const;

export type FlowResourceStateTranslationKey =
  keyof typeof FLOW_RESOURCE_STATE_TRANSLATIONS.en;
