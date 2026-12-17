// cspell:disable

export const ENV_TRANSLATIONS = {
  en: {
    "ui.env.managedSystems": "Managed systems",
    "ui.env.managedSystemsNote": "Products or sites with runnable flows",
    "ui.env.environments": "Environments",
    "ui.env.environmentsNote": "Sibling targets available to System flows",
    "ui.env.ready": "Ready to use",
    "ui.env.readyNote": "Named prompts with launch context",
    "ui.env.selectedPreview": "Selected preview",
    "ui.env.none": "None",
    "ui.env.environment": "environment",
    "ui.env.previewFirst": "What the run setup selector will show first",
    "ui.env.library": "Workspace system library",
    "ui.env.systemsTitle": "Systems and environments",
    "ui.env.libraryDescription":
      "Manage each product system first, then define sibling Flows and Environments that Runs connect.",
    "ui.env.newSystem": "New system",
    "ui.env.addSystem": "Add new system",
    "ui.env.loading": "Loading shared systems…",

    "ui.env.runImpact": "Run impact",
    "ui.env.whatChanges": "What this changes",
    "ui.env.currentPreview": "Current preview",
    "ui.env.noSystemSelected": "No system selected",
    "ui.env.workspace": "Workspace: {workspace}",
    "ui.env.addPrompt": "Add a prompt to preview how this will launch a run.",
    "ui.env.useInRun": "Use in run setup",
    "ui.env.saved": "Saved",
    "ui.env.reviewBeforeSave": "Review changes before saving",
    "ui.env.saveDescription":
      "Saved system environments are immediately available in the run setup selector.",
    "ui.env.resetDefaults": "Reset defaults",
    "ui.env.saveEnvironments": "Save environments",
    "ui.env.saving": "Saving…",
    "ui.env.saveSystem": "Save system environments",
  },
} as const;

export type EnvTranslationKey = keyof typeof ENV_TRANSLATIONS.en;
