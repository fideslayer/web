import type { RunPlan } from "./coverage/plan-types";
import type { components as managerComponents } from "./generated/runtime-agent-manager";
import type { components as registryComponents } from "./generated/registry";
import type {
  AdapterStatusSnapshot,
  ParallelismReview,
  ParentReviewResult,
  RunComparison,
  RunTimelineEvent,
  TraceReviewStatus,
} from "./run-types/evidenceTypes";
type RegistryEnvironmentSettings =
  registryComponents["schemas"]["EnvironmentSettings"];

/**
 * One deployment Environment. `system_id` null marks an entry in the shared
 * default list; a System's own entries carry that System's id.
 */
export interface FlowEnvironment {
  key: string;
  prompt: string;
  system_id: string | null;
}
export interface EnvironmentSettings {
  environments: FlowEnvironment[];
  notices?: string[];
}
/** A save answers with the saved list and plain-language notices for parts it did not save. */
export type EnvironmentSettingsResponse = RegistryEnvironmentSettings & {
  notices?: string[];
};
type RegistryEvidenceRequirementRow =
  registryComponents["schemas"]["EvidenceRequirementRow"];
type RegistryReport = registryComponents["schemas"]["Report"];
type RegistryValidationSynthesis =
  registryComponents["schemas"]["ValidationSynthesis"];

export type ValidationStatus =
  registryComponents["schemas"]["ValidationStatus"];
export type EvidenceRequirementStatus =
  registryComponents["schemas"]["EvidenceRequirementStatus"];
export type EvidenceRequirementRow = RegistryEvidenceRequirementRow;
export type ValidationSynthesis = RegistryValidationSynthesis;
export type ReleaseCheckStatus = ValidationStatus;
export type ReleaseCheckSynthesis = ValidationSynthesis;
export type ReleaseCheck = Validation;
export type StartReleaseCheckRunsRequest = StartValidationRunsRequest;
export type StartReleaseCheckRunsResponse = StartValidationRunsResponse;
export type RegistryValidation = registryComponents["schemas"]["Validation"];

/**
 * Registry returns a System-scoped Environment reference; UI keeps the legacy
 * display key and an empty report-id list at the API boundary.
 */
type NormalizedValidationFields = {
  change_context: Record<string, unknown>;
  environment_key: string;
  report_ids: string[];
};

export type Validation = Omit<
  RegistryValidation,
  "environment" | keyof NormalizedValidationFields
> &
  NormalizedValidationFields;
type RegistryStartValidationRunsRequest =
  registryComponents["schemas"]["StartValidationRunsRequest"];
type RegistryStartValidationRunsResponse =
  registryComponents["schemas"]["StartValidationRunsResponse"];

/**
 * Registry's StartValidationRuns request, including a System-scoped
 * Environment reference. `report_ids` remains an explicit UI compatibility
 * selection until Registry owns that selection in its request contract.
 */
export type StartValidationRunsRequest = Omit<
  RegistryStartValidationRunsRequest,
  "change_context"
> & {
  change_context?: Record<string, unknown>;
  report_ids?: string[];
};
export type StartValidationRunsResponse = Omit<
  RegistryStartValidationRunsResponse,
  "flows" | "release_check" | "runs" | "validation"
> & {
  flows: Flow[];
  release_check?: Validation;
  runs: Run[];
  validation: Validation;
};
/** A reusable validation template owned and authorized by one System. */
export type SystemReport = RegistryReport;
export type CreateReportRequest =
  registryComponents["schemas"]["CreateReportRequest"];
export type UpdateReportRequest =
  registryComponents["schemas"]["UpdateReportRequest"];

type RegistryFlow = registryComponents["schemas"]["Flow"];

/**
 * Registry's Flow response with the UI's empty-list normalization applied.
 * Registry omits `report_ids` when no Reports are selected; UI consumers always
 * receive a list.
 */
export type Flow = Omit<RegistryFlow, "report_ids"> & {
  report_ids: string[];
};

/** Immutable revision created when a Flow or Report is explicitly versioned. */
export type ImmutableVersionRecord =
  registryComponents["schemas"]["EntityVersion"];

type RegistryArtifactReference =
  registryComponents["schemas"]["ArtifactReference"];

/**
 * Registry omits nullable artifact metadata. Evidence views receive explicit
 * nulls after `normalizeEvidence` at the API boundary.
 */
export type ArtifactReference = Omit<
  RegistryArtifactReference,
  "content_type" | "object_key" | "reason" | "url"
> & {
  content_type: string | null;
  object_key: string | null;
  reason: string | null;
  url: string | null;
  /** Absent on a registry without planned artifacts. */
  flow_id?: string;
  step_keys?: string[];
};

// Run Suite contract from registry develop (openapi.json). Hand-written until the web client
// regenerates: the committed registry.ts still has the removed validation schemas, which
// regeneration would break (see the PR body).
export type RunStepResult = {
  key: string;
  status: "passed" | "failed" | "skipped";
  duration_ms?: number | null;
  evidence?: string[];
  note?: string | null;
};
export type FlowReport = {
  flow_id: string;
  flow_name: string;
  run_id: string;
  verdict: "passed" | "failed";
  steps_passed: number;
  steps_total: number;
  steps: RunStepResult[];
  failed_step_key?: string | null;
  time_to_failure_ms?: number | null;
  agent_text?: string | null;
};
export type RunSuiteSynthesis = {
  summary: string;
  run_report_count: number;
  flow_count: number;
  conclusions: string[];
  blockers: string[];
  gaps: string[];
  open_questions: string[];
  flows?: FlowReport[];
  failed_flow_ids?: string[];
};
export type RunSuite = {
  id: string;
  flow_ids: string[];
  run_ids: string[];
  status: "pending" | "running" | "blocked" | "failed" | "ready";
  change_context: Record<string, unknown>;
  environment: { key: string; system_id: string | null };
  synthesis?: RunSuiteSynthesis | null;
  created_at: string;
  updated_at: string;
};
// Agent summary spans from registry PR #514 (openapi.json). Hand-written: the generated client is stale.
export type SummaryEvidenceRef =
  | { kind: "step"; step_key: string }
  | { kind: "artifact"; artifact_id: string }
  | { kind: "video"; artifact_id: string; start_ms: number; end_ms: number }
  | { kind: "log"; artifact_id: string; start_line: number; end_line: number };
export type AgentSummarySpan = {
  text: string;
  flow_id?: string | null;
  /** Absent or empty for plain text (registry#514 makes it optional). */
  evidence?: SummaryEvidenceRef[];
};
export type RegistryRun = registryComponents["schemas"]["Run"];

type NormalizedRunFields = {
  agent_result: number | null;
  agent_summary: string | null;
  /** The summary split into evidence-backed phrases. Absent when the agent sent plain text. */
  agent_summary_spans?: AgentSummarySpan[] | null;
  archived_at: string | null;
  blocked_bucket: string | null;
  confidence: number | null;
  environment_key?: string | null;
  environment?: RegistryRun["environment"];
  execution_target?: "local_agent" | "remote" | null;
  finished_at: string | null;
  report: string | null;
  report_answers: unknown | null;
  review_decision: "pass" | "block" | "exception" | null;
  review_note: string | null;
  reviewed_at: string | null;
  /** Steps the local agent reported; set once. Absent on Runs recorded before steps existed. */
  steps?: RunStepResult[] | null;
};

/**
 * Registry's Run schema with UI-ready nullable fields and the legacy display
 * environment key derived once at the API boundary.
 */
export type Run = Omit<RegistryRun, keyof NormalizedRunFields | "environment"> &
  NormalizedRunFields & {
    /** Set by the registry trust epic; text-only evidence is "weaker". */
    evidence_strength?: "strong" | "standard" | "weaker" | null;
    /** The saved plan; null until the agent saves one (PLANNING). */
    plan?: RunPlan | null;
  };

export type ManagerContainerSnapshot =
  managerComponents["schemas"]["ContainerStateSnapshot"];
export type ManagerReport = managerComponents["schemas"]["RuntimeReport"];
export type ManagerAgentReport = managerComponents["schemas"]["AgentReport"];
export type ManagerRuntimeArtifact =
  managerComponents["schemas"]["RuntimeArtifact"];
export type ManagerLangSmithInfo =
  managerComponents["schemas"]["LangSmithInfo"];
export type ManagerStatusResponse =
  managerComponents["schemas"]["StatusResponse"];
export type ManagerStartRequest = managerComponents["schemas"]["StartRequest"];
export type ManagerStartResponse =
  managerComponents["schemas"]["StartResponse"];
export type ManagerStopRequest = managerComponents["schemas"]["StopRequest"];
export type ManagerStopResponse = managerComponents["schemas"]["StopResponse"];

export interface Evidence {
  run: Run;
  logs: string[];
  artifacts: ManagerRuntimeArtifact[];
  artifact_summary: EvidenceArtifactSummary[];
  artifact_manifest: ArtifactReference[];
  artifact_status: "ready" | "warning" | "blocked" | "missing";
  run_timeline: RunTimelineEvent[];
  run_progress: RunProgressItem[];
  trace: TraceReviewStatus;
  comparison: RunComparison;
  parallelism: ParallelismReview;
  parent_review: ParentReviewResult;
  adapter_status: AdapterStatusSnapshot;
  langsmith: ManagerLangSmithInfo | null;
  manager: {
    current: ManagerContainerSnapshot | null;
    last_result: ManagerReport | null;
  };
  /** Who started and reviewed the run. Absent or null for runs recorded before actors were stored. */
  started_by?: string | null;
  started_via?: "person" | "agent" | null;
  started_display_name?: string | null;
  reviewed_by?: string | null;
  reviewed_via?: "person" | "agent" | null;
  reviewed_display_name?: string | null;
  /** Real reviewer kind, derived from the channel; set by the registry trust epic. */
  reviewer_kind?: "agent" | "human" | null;
  /** User id of the person an agent reviewer acts for. */
  on_behalf_of?: string | null;
  on_behalf_of_name?: string | null;
  self_approved?: boolean | null;
}

type RegistryEvidenceArtifactSummary =
  registryComponents["schemas"]["EvidenceArtifactSummary"];

/** Registry omits nullable summary metadata; normalize it at the API boundary. */
export type EvidenceArtifactSummary = Omit<
  RegistryEvidenceArtifactSummary,
  "reason" | "url"
> & {
  reason: string | null;
  url: string | null;
};

export type RunProgressItem = registryComponents["schemas"]["RunProgressItem"];

export type StoredRun = Run & {
  manager_current?: ManagerContainerSnapshot | null;
  manager_last_result?: ManagerReport | null;
  manager_langsmith?: ManagerLangSmithInfo | null;
};
