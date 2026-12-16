// cspell:disable

export const NEW_RUN_TRANSLATIONS = {
  en: {
    "ui.newRun.eyebrow": "Run setup",
    "ui.newRun.title": "Start a validation run",
    "ui.newRun.description":
      "Capture the change, environment, flow goal, Report questions, and evidence expectations before runtime starts.",
    "ui.newRun.loading": "Loading Run setup…",
    "ui.newRun.loadFailed": "Run setup could not be loaded",
    "ui.newRun.loadFailedDescription":
      "Flows or Reports could not be loaded. Try again before starting a Run.",
    "ui.newRun.flowsUnavailable": "Flows could not be loaded.",
    "ui.newRun.reportsUnavailable": "Reports could not be loaded.",
    "ui.newRun.retry": "Try again",
  },
} as const;

export type NewRunTranslationKey = keyof typeof NEW_RUN_TRANSLATIONS.en;
