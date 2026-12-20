// cspell:disable

export const SYSTEMS_OVERVIEW_TRANSLATIONS = {
  en: {
    "ui.systemsOverview.eyebrow": "Systems overview",
    "ui.systemsOverview.title":
      "Manage every FidesLayer System from one dashboard",
    "ui.systemsOverview.description":
      "Create a System, open its scoped Flows and Runs, or manage the environments that decide whether that System is active in validations.",
    "ui.systemsOverview.actions": "System dashboard actions",
    "ui.systemsOverview.create": "Create system",
    "ui.systemsOverview.manage": "Manage or disable systems",
    "ui.systemsOverview.summary": "Systems summary",
    "ui.systemsOverview.systems": "Systems",
    "ui.systemsOverview.environments": "Environments",
    "ui.systemsOverview.flows": "Flows",
    "ui.systemsOverview.runs": "Runs",
    "ui.systemsOverview.needsSetup": "Needs setup",
    "ui.systemsOverview.firstRunNeeded": "First run needed",
    "ui.systemsOverview.productBoundaries": "Product/site boundaries",
    "ui.systemsOverview.runnableTargets": "Runnable targets",
    "ui.systemsOverview.scopedChecks": "Checks scoped to Systems",
    "ui.systemsOverview.validationHistory": "Validation history",
    "ui.systemsOverview.missingSetup":
      "Missing Reports, Flows, or Environments",
    "ui.systemsOverview.reportContracts": "Report contracts for validation",
    "ui.systemsOverview.firstRunDescription":
      "Configured Systems awaiting validation",
    "ui.systemsOverview.list": "Systems list",
    "ui.systemsOverview.system": "System",
    "ui.systemsOverview.setupNeeded": "Setup needed",
    "ui.systemsOverview.active": "Active",
    "ui.systemsOverview.readyToRun": "Ready to run",
    "ui.systemsOverview.openDashboard": "Open dashboard",
    "ui.systemsOverview.addEnvironment": "Add an Environment",
    "ui.systemsOverview.createFlow": "Create a Flow",
    "ui.systemsOverview.startFirstRun": "Start first Run",
    "ui.systemsOverview.manageDisable": "Manage / disable",
    "ui.systemsOverview.emptyTitle": "No Systems yet",
    "ui.systemsOverview.emptyDescription":
      "Create your first System to define the product/site boundary FidesLayer should validate.",
    "ui.connectAgent.title": "Connect your agent",
    "ui.connectAgent.description":
      "Add the FidesLayer MCP server to your agent, then paste the prompt.",
    "ui.connectAgent.urlLabel": "MCP server URL",
    "ui.connectAgent.promptLabel": "Agent prompt",
    "ui.connectAgent.prompt":
      "Connect to the FidesLayer MCP server at {url}. Sign in when asked. Then list my workspaces and Systems, and tell me what you find.",
    "ui.connectAgent.docs": "Read the connect guide (opens in a new tab)",
  },
} as const;

export type SystemsOverviewTranslationKey =
  keyof typeof SYSTEMS_OVERVIEW_TRANSLATIONS.en;
