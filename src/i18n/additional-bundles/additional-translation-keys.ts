import type { SystemsOverviewTranslationKey } from "../additional/systems-overview/systems-overview.translation";
import type { FlowTranslationKey } from "../additional/flow-core/flow.translation";
import type { FlowResourceStateTranslationKey } from "../additional/flow-creation-state/flow-resource-state.translation";
import type { FlowReportRecoveryTranslationKey } from "../additional/run-flow-state/flow-report-recovery.translation";
import type { FlowCreationTranslationKey } from "../additional/flow-creation-state/flow-creation.translation";
import type { FlowCreationSystemResourceStateTranslationKey } from "../additional/flow-creation-state/flow-creation-system-resource-state.translation";
import type { FlowRunTranslationKey } from "../additional/run-flow-state/flow-run.translation";
import type { RunsTranslationKey } from "../additional/runs/runs.translation";
import type { SettingsTranslationKey } from "../additional/settings/settings.translation";
import type { HomeTranslationKey } from "../additional/page-copy/home.translation";
import type { SystemTranslationKey } from "../additional/system.translation";
import type { NewRunTranslationKey } from "../additional/page-copy/new-run.translation";
import type { EnvironmentsTranslationKey } from "../additional/environments-state/environments.translation";
import type { EnvTranslationKey } from "../additional/environments-state/env.translation";
import type { EnvironmentSettingsResourceStateTranslationKey } from "../additional/environments-state/environment-settings-resource-state.translation";
import type { CoverageTranslationKey } from "../additional/review-coverage/coverage.translation";
import type { ReviewTranslationKey } from "../additional/review-coverage/review.translation";
import type { ReportTranslationKey } from "../additional/reports/report.translation";
import type { ModelTranslationKey } from "../additional/review-coverage/model.translation";
import type { TokenAccessTranslationKey } from "../additional/token-access/token-access.translation";
import type { TokenAccessReviewTranslationKey } from "../additional/token-access/token-access-review.translation";
import type { ReportVersionHistoryTranslationKey } from "../additional/page-copy/report-version-history.translation";
import type { RunHistoryTranslationKey } from "../additional/run-history/run-history.translation";
import type { RunDetailNavigationTranslationKey } from "../additional/run-flow-state/run-detail-navigation.translation";
import type { WorkspaceImportTranslationKey } from "../workspace-import/workspace-import.translation";
import type { NotFoundTranslationKey } from "../additional/not-found/not-found.translation";

export type AdditionalTranslationKey =
  | SystemsOverviewTranslationKey
  | FlowTranslationKey
  | FlowResourceStateTranslationKey
  | FlowReportRecoveryTranslationKey
  | FlowCreationTranslationKey
  | FlowCreationSystemResourceStateTranslationKey
  | FlowRunTranslationKey
  | RunsTranslationKey
  | SettingsTranslationKey
  | HomeTranslationKey
  | SystemTranslationKey
  | NewRunTranslationKey
  | EnvironmentsTranslationKey
  | EnvTranslationKey
  | EnvironmentSettingsResourceStateTranslationKey
  | CoverageTranslationKey
  | ReviewTranslationKey
  | ReportTranslationKey
  | ModelTranslationKey
  | TokenAccessTranslationKey
  | TokenAccessReviewTranslationKey
  | ReportVersionHistoryTranslationKey
  | WorkspaceImportTranslationKey
  | RunHistoryTranslationKey
  | RunDetailNavigationTranslationKey
  | NotFoundTranslationKey;
