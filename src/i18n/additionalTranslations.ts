// cspell:disable

import {
  SYSTEMS_OVERVIEW_TRANSLATIONS,
  type SystemsOverviewTranslationKey,
} from "./additional/systems-overview-translations";
import {
  FLOW_TRANSLATIONS,
  type FlowTranslationKey,
} from "./additional/flow-translations";
import {
  RUNS_TRANSLATIONS,
  type RunsTranslationKey,
} from "./additional/runs-translations";
import {
  SETTINGS_TRANSLATIONS,
  type SettingsTranslationKey,
} from "./additional/settings-translations";
import {
  SCHEDULES_TRANSLATIONS,
  type SchedulesTranslationKey,
} from "./additional/schedules-translations";
import {
  HOME_TRANSLATIONS,
  type HomeTranslationKey,
} from "./additional/home-translations";
import {
  SYSTEM_TRANSLATIONS,
  type SystemTranslationKey,
} from "./additional/system-translations";
import {
  NEW_RUN_TRANSLATIONS,
  type NewRunTranslationKey,
} from "./additional/new-run-translations";
import {
  ENVIRONMENTS_TRANSLATIONS,
  type EnvironmentsTranslationKey,
} from "./additional/environments-translations";
import {
  ENV_TRANSLATIONS,
  type EnvTranslationKey,
} from "./additional/env-translations";
import {
  COVERAGE_TRANSLATIONS,
  type CoverageTranslationKey,
} from "./additional/coverage-translations";
import {
  REVIEW_TRANSLATIONS,
  type ReviewTranslationKey,
} from "./additional/review-translations";
import {
  REPORT_TRANSLATIONS,
  type ReportTranslationKey,
} from "./additional/report-translations";
import {
  MODEL_TRANSLATIONS,
  type ModelTranslationKey,
} from "./additional/model-translations";

export type AdditionalTranslationKey =
  | SystemsOverviewTranslationKey
  | FlowTranslationKey
  | RunsTranslationKey
  | SettingsTranslationKey
  | SchedulesTranslationKey
  | HomeTranslationKey
  | SystemTranslationKey
  | NewRunTranslationKey
  | EnvironmentsTranslationKey
  | EnvTranslationKey
  | CoverageTranslationKey
  | ReviewTranslationKey
  | ReportTranslationKey
  | ModelTranslationKey;

export const ADDITIONAL_TRANSLATIONS = {
  en: {
    ...SYSTEMS_OVERVIEW_TRANSLATIONS.en,
    ...FLOW_TRANSLATIONS.en,
    ...RUNS_TRANSLATIONS.en,
    ...SETTINGS_TRANSLATIONS.en,
    ...SCHEDULES_TRANSLATIONS.en,
    ...HOME_TRANSLATIONS.en,
    ...SYSTEM_TRANSLATIONS.en,
    ...NEW_RUN_TRANSLATIONS.en,
    ...ENVIRONMENTS_TRANSLATIONS.en,
    ...ENV_TRANSLATIONS.en,
    ...COVERAGE_TRANSLATIONS.en,
    ...REVIEW_TRANSLATIONS.en,
    ...REPORT_TRANSLATIONS.en,
    ...MODEL_TRANSLATIONS.en,
  },
  es: {
    ...SYSTEMS_OVERVIEW_TRANSLATIONS.es,
    ...FLOW_TRANSLATIONS.es,
    ...RUNS_TRANSLATIONS.es,
    ...SETTINGS_TRANSLATIONS.es,
    ...SCHEDULES_TRANSLATIONS.es,
    ...HOME_TRANSLATIONS.es,
    ...SYSTEM_TRANSLATIONS.es,
    ...NEW_RUN_TRANSLATIONS.es,
    ...ENVIRONMENTS_TRANSLATIONS.es,
    ...ENV_TRANSLATIONS.es,
    ...COVERAGE_TRANSLATIONS.es,
    ...REVIEW_TRANSLATIONS.es,
    ...REPORT_TRANSLATIONS.es,
    ...MODEL_TRANSLATIONS.es,
  },
  hi: {
    ...SYSTEMS_OVERVIEW_TRANSLATIONS.hi,
    ...FLOW_TRANSLATIONS.hi,
    ...RUNS_TRANSLATIONS.hi,
    ...SETTINGS_TRANSLATIONS.hi,
    ...SCHEDULES_TRANSLATIONS.hi,
    ...HOME_TRANSLATIONS.hi,
    ...SYSTEM_TRANSLATIONS.hi,
    ...NEW_RUN_TRANSLATIONS.hi,
    ...ENVIRONMENTS_TRANSLATIONS.hi,
    ...ENV_TRANSLATIONS.hi,
    ...COVERAGE_TRANSLATIONS.hi,
    ...REVIEW_TRANSLATIONS.hi,
    ...REPORT_TRANSLATIONS.hi,
    ...MODEL_TRANSLATIONS.hi,
  },
  he: {
    ...SYSTEMS_OVERVIEW_TRANSLATIONS.he,
    ...FLOW_TRANSLATIONS.he,
    ...RUNS_TRANSLATIONS.he,
    ...SETTINGS_TRANSLATIONS.he,
    ...SCHEDULES_TRANSLATIONS.he,
    ...HOME_TRANSLATIONS.he,
    ...SYSTEM_TRANSLATIONS.he,
    ...NEW_RUN_TRANSLATIONS.he,
    ...ENVIRONMENTS_TRANSLATIONS.he,
    ...ENV_TRANSLATIONS.he,
    ...COVERAGE_TRANSLATIONS.he,
    ...REVIEW_TRANSLATIONS.he,
    ...REPORT_TRANSLATIONS.he,
    ...MODEL_TRANSLATIONS.he,
  },
} as const;
