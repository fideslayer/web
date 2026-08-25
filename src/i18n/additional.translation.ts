// cspell:disable

import { SYSTEMS_OVERVIEW_TRANSLATIONS } from "./additional/systems-overview.translation";
import { FLOW_TRANSLATIONS } from "./additional/flow.translation";
import { RUNS_TRANSLATIONS } from "./additional/runs.translation";
import { SETTINGS_TRANSLATIONS } from "./additional/settings.translation";
import { HOME_TRANSLATIONS } from "./additional/home.translation";
import { SYSTEM_TRANSLATIONS } from "./additional/system.translation";
import { SYSTEM_REPORTS_TRANSLATIONS } from "./additional/system-reports.translation";
import { NEW_RUN_TRANSLATIONS } from "./additional/new-run.translation";
import { ENVIRONMENTS_TRANSLATIONS } from "./additional/environments.translation";
import { ENV_TRANSLATIONS } from "./additional/env.translation";
import { COVERAGE_TRANSLATIONS } from "./additional/coverage.translation";
import { REVIEW_TRANSLATIONS } from "./additional/review.translation";
import { REPORT_TRANSLATIONS } from "./additional/report.translation";
import { MODEL_TRANSLATIONS } from "./additional/model.translation";
import { TOKEN_ACCESS_TRANSLATIONS } from "./additional/token-access.translation";
import { WORKSPACE_IMPORT_TRANSLATIONS } from "./workspace-import.translation";

export const ADDITIONAL_TRANSLATIONS = {
  en: {
    ...SYSTEMS_OVERVIEW_TRANSLATIONS.en,
    ...FLOW_TRANSLATIONS.en,
    ...RUNS_TRANSLATIONS.en,
    ...SETTINGS_TRANSLATIONS.en,
    ...HOME_TRANSLATIONS.en,
    ...SYSTEM_TRANSLATIONS.en,
    ...SYSTEM_REPORTS_TRANSLATIONS.en,
    ...NEW_RUN_TRANSLATIONS.en,
    ...ENVIRONMENTS_TRANSLATIONS.en,
    ...ENV_TRANSLATIONS.en,
    ...COVERAGE_TRANSLATIONS.en,
    ...REVIEW_TRANSLATIONS.en,
    ...REPORT_TRANSLATIONS.en,
    ...MODEL_TRANSLATIONS.en,
    ...TOKEN_ACCESS_TRANSLATIONS.en,
    ...WORKSPACE_IMPORT_TRANSLATIONS.en,
  },
  es: {
    ...SYSTEMS_OVERVIEW_TRANSLATIONS.es,
    ...FLOW_TRANSLATIONS.es,
    ...RUNS_TRANSLATIONS.es,
    ...SETTINGS_TRANSLATIONS.es,
    ...HOME_TRANSLATIONS.es,
    ...SYSTEM_TRANSLATIONS.es,
    ...SYSTEM_REPORTS_TRANSLATIONS.es,
    ...NEW_RUN_TRANSLATIONS.es,
    ...ENVIRONMENTS_TRANSLATIONS.es,
    ...ENV_TRANSLATIONS.es,
    ...COVERAGE_TRANSLATIONS.es,
    ...REVIEW_TRANSLATIONS.es,
    ...REPORT_TRANSLATIONS.es,
    ...MODEL_TRANSLATIONS.es,
    ...TOKEN_ACCESS_TRANSLATIONS.es,
    ...WORKSPACE_IMPORT_TRANSLATIONS.es,
  },
  hi: {
    ...SYSTEMS_OVERVIEW_TRANSLATIONS.hi,
    ...FLOW_TRANSLATIONS.hi,
    ...RUNS_TRANSLATIONS.hi,
    ...SETTINGS_TRANSLATIONS.hi,
    ...HOME_TRANSLATIONS.hi,
    ...SYSTEM_TRANSLATIONS.hi,
    ...SYSTEM_REPORTS_TRANSLATIONS.hi,
    ...NEW_RUN_TRANSLATIONS.hi,
    ...ENVIRONMENTS_TRANSLATIONS.hi,
    ...ENV_TRANSLATIONS.hi,
    ...COVERAGE_TRANSLATIONS.hi,
    ...REVIEW_TRANSLATIONS.hi,
    ...REPORT_TRANSLATIONS.hi,
    ...MODEL_TRANSLATIONS.hi,
    ...TOKEN_ACCESS_TRANSLATIONS.hi,
    ...WORKSPACE_IMPORT_TRANSLATIONS.hi,
  },
  he: {
    ...SYSTEMS_OVERVIEW_TRANSLATIONS.he,
    ...FLOW_TRANSLATIONS.he,
    ...RUNS_TRANSLATIONS.he,
    ...SETTINGS_TRANSLATIONS.he,
    ...HOME_TRANSLATIONS.he,
    ...SYSTEM_TRANSLATIONS.he,
    ...SYSTEM_REPORTS_TRANSLATIONS.he,
    ...NEW_RUN_TRANSLATIONS.he,
    ...ENVIRONMENTS_TRANSLATIONS.he,
    ...ENV_TRANSLATIONS.he,
    ...COVERAGE_TRANSLATIONS.he,
    ...REVIEW_TRANSLATIONS.he,
    ...REPORT_TRANSLATIONS.he,
    ...MODEL_TRANSLATIONS.he,
    ...TOKEN_ACCESS_TRANSLATIONS.he,
    ...WORKSPACE_IMPORT_TRANSLATIONS.he,
  },
} as const;

export type AdditionalTranslationKey = keyof typeof ADDITIONAL_TRANSLATIONS.en;
