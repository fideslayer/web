// cspell:disable

import { SYSTEM_ENVIRONMENT_READINESS_TRANSLATIONS } from "./flow-environment-readiness/system-environment-readiness.translation";
import { SYSTEM_ENFORCEMENT_TRANSLATIONS } from "./system-enforcement/system-enforcement.translation";
import { SYSTEM_ENFORCEMENT_OFF_TRANSLATIONS } from "./system-enforcement/system-enforcement-off.translation";
import { SYSTEM_REPORTS_TRANSLATIONS } from "./reports/system-reports.translation";
import { SYSTEM_FLOW_READINESS_TRANSLATIONS } from "./flow-environment-readiness/system-flow-readiness.translation";
import { SYSTEM_REPORT_READINESS_TRANSLATIONS } from "./readiness/system-report-readiness.translation";
import { SYSTEM_RUN_HISTORY_READINESS_TRANSLATIONS } from "./system-run-history-readiness.translation";
import { SYSTEM_RUN_READINESS_TRANSLATIONS } from "./readiness/system-run-readiness.translation";
import { SYSTEM_FLOW_TRANSLATIONS } from "./system-flow/system-flow.translation";
import { SYSTEM_NAVIGATION_TRANSLATIONS } from "./system-navigation.translation";
import { SYSTEM_NEXT_STEP_TRANSLATIONS } from "./system-flow/system-next-step.translation";
import { SYSTEM_RESOURCE_STATE_TRANSLATIONS } from "./resource-state/system-resource-state.translation";
import { SYSTEM_SETTINGS_TRANSLATIONS } from "./settings/system-settings.translation";

export const SYSTEM_TRANSLATIONS = {
  en: {
    "ui.system.pageEyebrow": "System",
    "ui.system.pageDescription":
      "Manage this System's Flows and Environments from one System page.",
    ...SYSTEM_SETTINGS_TRANSLATIONS.en,
    ...SYSTEM_ENFORCEMENT_TRANSLATIONS.en,
    ...SYSTEM_ENFORCEMENT_OFF_TRANSLATIONS.en,
    "ui.system.configuration": "System configuration",
    "ui.system.configurationDescription":
      "Update the System and its Environments.",
    "ui.system.edit": "Edit systems and environments",
    ...SYSTEM_NAVIGATION_TRANSLATIONS.en,
    ...SYSTEM_NEXT_STEP_TRANSLATIONS.en,
    ...SYSTEM_ENVIRONMENT_READINESS_TRANSLATIONS.en,
    ...SYSTEM_RESOURCE_STATE_TRANSLATIONS.en,
    "ui.system.created": "System created",
    "ui.system.alreadyExists": "System already exists",
    "ui.system.alreadyExistsTitle": "Your System is ready",
    "ui.system.alreadyExistsDescription":
      "The System you intended to create is already available. You can continue using it.",
    "ui.system.nextSteps": "What would you like to do next?",
    "ui.system.nextStepsDescription":
      "Create an environment or configure a Flow for this System.",
    "ui.system.createEnvironment": "Create an environment",
    "ui.system.configureFlow": "Configure a Flow",
    "ui.system.view": "View System",
    ...SYSTEM_REPORTS_TRANSLATIONS.en,
    ...SYSTEM_REPORT_READINESS_TRANSLATIONS.en,
    ...SYSTEM_RUN_HISTORY_READINESS_TRANSLATIONS.en,
    ...SYSTEM_RUN_READINESS_TRANSLATIONS.en,
    ...SYSTEM_FLOW_READINESS_TRANSLATIONS.en,
    ...SYSTEM_FLOW_TRANSLATIONS.en,
  },
} as const;

export type SystemTranslationKey = keyof typeof SYSTEM_TRANSLATIONS.en;
