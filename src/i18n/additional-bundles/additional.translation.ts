// cspell:disable
import { NOT_FOUND_TRANSLATIONS } from "../additional/not-found/not-found.translation";
import { FLOW_TRANSLATIONS } from "../additional/flow-core/flow.translation";
import { FLOW_RESOURCE_STATE_TRANSLATIONS } from "../additional/flow-creation-state/flow-resource-state.translation";
import { FLOW_REPORT_RECOVERY_TRANSLATIONS } from "../additional/run-flow-state/flow-report-recovery.translation";
import { FLOW_CREATION_TRANSLATIONS } from "../additional/flow-creation-state/flow-creation.translation";
import { FLOW_CREATION_SYSTEM_RESOURCE_STATE_TRANSLATIONS } from "../additional/flow-creation-state/flow-creation-system-resource-state.translation";
import { FLOW_RUN_TRANSLATIONS } from "../additional/run-flow-state/flow-run.translation";
import { COVERAGE_TRANSLATIONS } from "../additional/review-coverage/coverage.translation";
import { ENVIRONMENTS_TRANSLATIONS } from "../additional/environments-state/environments.translation";
import { ENV_TRANSLATIONS } from "../additional/environments-state/env.translation";
import { ENVIRONMENT_SETTINGS_RESOURCE_STATE_TRANSLATIONS } from "../additional/environments-state/environment-settings-resource-state.translation";
import { HOME_TRANSLATIONS } from "../additional/page-copy/home.translation";
import { MODEL_TRANSLATIONS } from "../additional/review-coverage/model.translation";
import { NEW_RUN_TRANSLATIONS } from "../additional/page-copy/new-run.translation";
import { REPORT_TRANSLATIONS } from "../additional/reports/report.translation";
import { REVIEW_TRANSLATIONS } from "../additional/review-coverage/review.translation";
import { RUN_HISTORY_TRANSLATIONS } from "../additional/run-history/run-history.translation";
import { RUN_DETAIL_NAVIGATION_TRANSLATIONS } from "../additional/run-flow-state/run-detail-navigation.translation";
import { RUNS_TRANSLATIONS } from "../additional/runs/runs.translation";
import { SETTINGS_TRANSLATIONS } from "../additional/settings/settings.translation";
import { SYSTEM_TRANSLATIONS } from "../additional/system.translation";
import { SYSTEMS_OVERVIEW_TRANSLATIONS } from "../additional/systems-overview/systems-overview.translation";
import { TOKEN_ACCESS_TRANSLATIONS } from "../additional/token-access/token-access.translation";
import { TOKEN_ACCESS_REVIEW_TRANSLATIONS } from "../additional/token-access/token-access-review.translation";
import { REPORT_VERSION_HISTORY_TRANSLATIONS } from "../additional/page-copy/report-version-history.translation";
import { WORKSPACE_IMPORT_TRANSLATIONS } from "../workspace-import/workspace-import.translation";

export type { AdditionalTranslationKey } from "./additional-translation-keys";

export const ADDITIONAL_TRANSLATIONS = {
  en: {
    ...SYSTEMS_OVERVIEW_TRANSLATIONS.en,
    ...FLOW_TRANSLATIONS.en,
    ...FLOW_RESOURCE_STATE_TRANSLATIONS.en,
    ...FLOW_REPORT_RECOVERY_TRANSLATIONS.en,
    ...FLOW_CREATION_TRANSLATIONS.en,
    ...FLOW_CREATION_SYSTEM_RESOURCE_STATE_TRANSLATIONS.en,
    ...FLOW_RUN_TRANSLATIONS.en,
    ...RUNS_TRANSLATIONS.en,
    ...SETTINGS_TRANSLATIONS.en,
    ...HOME_TRANSLATIONS.en,
    ...SYSTEM_TRANSLATIONS.en,
    ...NEW_RUN_TRANSLATIONS.en,
    ...ENVIRONMENTS_TRANSLATIONS.en,
    ...ENV_TRANSLATIONS.en,
    ...ENVIRONMENT_SETTINGS_RESOURCE_STATE_TRANSLATIONS.en,
    ...COVERAGE_TRANSLATIONS.en,
    ...REVIEW_TRANSLATIONS.en,
    ...REPORT_TRANSLATIONS.en,
    ...MODEL_TRANSLATIONS.en,
    ...TOKEN_ACCESS_TRANSLATIONS.en,
    ...TOKEN_ACCESS_REVIEW_TRANSLATIONS.en,
    ...REPORT_VERSION_HISTORY_TRANSLATIONS.en,
    ...WORKSPACE_IMPORT_TRANSLATIONS.en,
    ...RUN_HISTORY_TRANSLATIONS.en,
    ...RUN_DETAIL_NAVIGATION_TRANSLATIONS.en,
    ...NOT_FOUND_TRANSLATIONS.en,
  },
} as const;
