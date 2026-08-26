import type { components as managerComponents } from "./generated/runtime-agent-manager";
import type { components as registryComponents } from "./generated/registry";
import type {
  AdapterStatusSnapshot,
  ParallelismReview,
  ParentReviewResult,
  RunComparison,
  RunTimelineEvent,
  TraceReviewStatus,
} from "./evidenceTypes";
export interface FlowEnvironment {
  prompt: string;
  system_id?: string | null;
}
export interface EnvironmentSettings {
  environments: Record<string, FlowEnvironment>;
}
export type ValidationStatus =
  "pending" | "running" | "blocked" | "failed" | "ready";
export type EvidenceRequirementStatus = "satisfied" | "missing";
export interface EvidenceRequirementRow {
  flow_id: string;
  run_id?: string | null;
  requirement: string;
  status: EvidenceRequirementStatus;
  evidence_refs: string[];
}
export interface ValidationSynthesis {
  summary: string;
  run_report_count: number;
  flow_count: number;
  conclusions: string[];
  blockers: string[];
  gaps: string[];
  open_questions: string[];
  evidence_matrix?: EvidenceRequirementRow[];
}
export type ReleaseCheckStatus = ValidationStatus;
export type ReleaseCheckSynthesis = ValidationSynthesis;
export type ReleaseCheck = Validation;
export type StartReleaseCheckRunsRequest = StartValidationRunsRequest;
export type StartReleaseCheckRunsResponse = StartValidationRunsResponse;
export interface Validation {
  id: string;
  change_context: Record<string, unknown>;
  environment_key: string;
  flow_ids: string[];
  report_ids: string[];
  run_ids: string[];
  status: ValidationStatus;
  synthesis?: ValidationSynthesis | null;
  created_at: string;
  updated_at: string;
}
export interface StartValidationRunsRequest {
  change_context?: Record<string, unknown>;
  environment_key: string;
  flow_ids: string[];
  report_ids: string[];
}
export interface StartValidationRunsResponse {
  validation: Validation;
  release_check?: Validation;
  runs: Run[];
  flows: Flow[];
}
export interface WorkspaceReport {
  id: string;
  workspace_id: string;
  name: string;
  description: string | null;
  template: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

/** A reusable validation template owned and authorized by one System. */
export interface SystemReport {
  id: string;
  system_id: string;
  name: string;
  description: string | null;
  template: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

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
export interface ImmutableVersionRecord {
  readonly id: string;
  readonly created_at: string;
}

export interface ArtifactReference {
  artifact_id: string;
  kind: string;
  label: string;
  requirement: "required" | "conditional" | "optional";
  purpose: "review" | "debug";
  status: "ready" | "warning" | "blocked" | "missing";
  object_key: string | null;
  content_type: string | null;
  url: string | null;
  retention_status: "retained" | "manually_removed" | "missing";
  reason: string | null;
  cited_by: string[];
}

export interface Run {
  id: string;
  flow_id: string;
  status:
    | "ready"
    | "initializing"
    | "running"
    | "done"
    | "blocked"
    | "stopped"
    | "failed";
  confidence: number | null;
  agent_result: number | null;
  agent_summary: string | null;
  report: string | null;
  report_answers: unknown | null;
  blocked_bucket: string | null;
  review_decision: "pass" | "block" | "exception" | null;
  review_note: string | null;
  created_at: string;
  finished_at: string | null;
  reviewed_at: string | null;
  archived_at: string | null;
  environment_key?: string | null;
  execution_target?: "local_agent" | "remote" | null;
}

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
}

export interface EvidenceArtifactSummary {
  kind: string;
  label: string;
  status: "ready" | "warning" | "blocked" | "missing";
  requirement: "required" | "conditional" | "optional";
  url: string | null;
  reason: string | null;
}

export interface RunProgressItem {
  phase:
    | "queued"
    | "starting_agent"
    | "running_checks"
    | "collecting_evidence"
    | "report_ready";
  label: string;
  detail: string;
  state: "complete" | "active" | "pending" | "blocked";
  proof: string | null;
}

export type StoredRun = Run & {
  manager_current?: ManagerContainerSnapshot | null;
  manager_last_result?: ManagerReport | null;
  manager_langsmith?: ManagerLangSmithInfo | null;
};
