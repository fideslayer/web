// cspell:disable

export const ONBOARDING_TRANSLATIONS = {
  en: {
    "app.layout.getStarted": "Get started",
    "onboarding.eyebrow": "First steps",
    "onboarding.title": "How do you want to set up FidesLayer?",
    "onboarding.description":
      "Choose a guided conversation with the agent or configure your first System yourself. You can switch paths at any time.",
    "onboarding.descriptionManual": "Configure your first System yourself.",
    "onboarding.options": "Setup options",
    "onboarding.guided.title": "Go with the agent",
    "onboarding.guided.label": "01 · Guided",
    "onboarding.guided.description":
      "Describe what you want to validate. The agent will help you choose a System, shape the first Flow, and prepare the path to a Run.",
    "onboarding.guided.action": "Start with the agent",
    "onboarding.manual.title": "Set up manually",
    "onboarding.manual.label": "02 · Manual",
    "onboarding.manual.description":
      "Create your first System and define its product or site boundary yourself, then continue into Flows and Environments.",
    "onboarding.manual.action": "Open manual setup",
    "onboarding.note":
      "No irreversible action happens on this page. You will review setup details before anything is saved or run.",
    "onboarding.back": "Back to workspace",
    "onboarding.agentWelcome": "Hi! Let’s create your new System.",
    "onboarding.agentQuestion": "What is the name of the System?",
  },
} as const;

export type OnboardingTranslationKey = keyof typeof ONBOARDING_TRANSLATIONS.en;
