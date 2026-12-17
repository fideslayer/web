// cspell:disable

export const MODEL_TRANSLATIONS = {
  en: {
    "ui.model.eyebrow": "System run model",
    "ui.model.title": "System owns Flows and Environments",
    "ui.model.description":
      "Flows are reusable journeys. Environments are runnable targets. A Run connects one Flow to one Environment.",
    "ui.model.paths": "Canonical system resource paths",
    "ui.model.rule":
      "How it runs: System is the parent; Flows and Environments are siblings; a Run uses one Flow with one Environment.",
  },
} as const;

export type ModelTranslationKey = keyof typeof MODEL_TRANSLATIONS.en;
