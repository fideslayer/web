// cspell:disable

export const FLOW_RUN_TRANSLATIONS = {
  en: {
    "ui.flow.configureRun": "Configure run",
    "ui.flow.runStartFailed": "Run could not be started",
    "ui.flow.runStartRetry": "Try again",
  },
} as const;

export type FlowRunTranslationKey = keyof typeof FLOW_RUN_TRANSLATIONS.en;
