import { FLOW_MERMAID_TRANSLATIONS } from "./flow-mermaid.translation";
import { FLOW_COMMON_TRANSLATIONS } from "./flow-common.translation";

export const FLOW_TRANSLATIONS = {
  en: {
    ...FLOW_COMMON_TRANSLATIONS.en,
    ...FLOW_MERMAID_TRANSLATIONS.en,
    "ui.flow.budgetCounting": "Measuring visible lines…",
    "ui.flow.budgetUnavailable":
      "The Flow preview is unavailable. Retry without discarding your draft.",
    "ui.flow.budgetHelp":
      "Keep one behavior and one outcome in each Flow; reuse other Flows with / references.",
    "ui.flow.budgetPreview": "Small-screen source preview (360px screen)",
    "ui.flow.budgetCount": "{count} / 20 visible lines, including blank lines",
    "ui.flow.budgetError":
      "Instructions exceed 20 visible lines in the small-screen preview. Split this into one behavior and one outcome; reference reusable Flows with /. Your draft has been kept.",
  },
} as const;

export type FlowTranslationKey = keyof typeof FLOW_TRANSLATIONS.en;
