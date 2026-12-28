// cspell:disable

export const SYSTEM_NEXT_STEP_TRANSLATIONS = {
  en: {
    "ui.system.nextStepTitle": "Recommended next step",
    "ui.system.setupProgress":
      "Setup progress: {completed} of {total} steps complete",
    "ui.system.setupChecklist": "System setup checklist",
    "ui.system.setupChecklistComplete": "Complete",
    "ui.system.setupChecklistEnvironment": "Configure an environment",
    "ui.system.setupChecklistFlow": "Create a Flow",
    "ui.system.setupChecklistReport": "Create a Report",
    "ui.system.setupChecklistRun": "Start a Run",
    "ui.system.nextStepLoading": "Checking what this System needs next…",
    "ui.system.nextStepUnavailable": "Recommended next step is unavailable",
    "ui.system.nextStepUnavailableDescription":
      "We could not load the System data needed to recommend the next step. Your saved System has not changed.",
    "ui.system.nextStepEnvironmentsUnavailable":
      "Environments could not be loaded.",
    "ui.system.nextStepFlowsUnavailable": "Flows could not be loaded.",
    "ui.system.nextStepReportsUnavailable": "Reports could not be loaded.",
    "ui.system.nextStepRunsUnavailable": "Runs could not be loaded.",
    "ui.system.nextStepEnvironmentDescription":
      "Configure an environment before starting validation runs.",
    "ui.system.nextStepFlowDescription":
      "Create a Flow to define the validation work for this System.",
    "ui.system.nextStepReportDescription":
      "Create a Report before starting a Run so its evidence has a review contract.",
    "ui.system.nextStepRunDescription":
      "Start a Run from a Flow to collect validation evidence.",
    "ui.system.nextStepRunHistoryDescription":
      "Review the recorded Run history and its validation evidence.",
  },
} as const;
