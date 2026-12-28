// cspell:disable
export const SETUP_DESCRIPTION_TRANSLATIONS = {
  en: {
    "wf.setup.changeDescription":
      "Name the validation, PR, branch, release candidate, or manual check this run should evaluate.",
    "wf.setup.environmentDescription":
      "Pick System → Environment. The selected Environment supplies the target URL and context.",
    "wf.setup.missionDescription":
      "Describe the user journey in plain language before choosing optional bundle details.",
    "wf.setup.flowsDescription":
      "Optionally run existing Flows against the same selected environment as a bundle.",
    "wf.setup.reportDescription":
      "Advanced: adjust the questions and evidence the validation owner should review.",
    "wf.setup.reviewDescription":
      "Confirm the receipt, missing fields, flow count, and evidence expectations before runtime starts.",
  },
} as const;
export type SetupDescriptionTranslationKey =
  keyof typeof SETUP_DESCRIPTION_TRANSLATIONS.en;
