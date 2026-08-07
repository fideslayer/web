import type { components } from "./generated/runtime-agent-manager";
import type { AdapterStatusSnapshot, ParallelismReview, ParentReviewResult, RunComparison, RunTimelineEvent, TraceReviewStatus } from "./evidenceTypes";
import type { SystemAccessPolicy } from "./systemAccessTypes";
export type EnvironmentRuntime = "docker" | "kubernetes";
export interface FlowEnvironment { access_policy?: SystemAccessPolicy | null; initial_prompt: string; runtime?: EnvironmentRuntime; site_url?: string | null; system_name?: string | null; }
export interface EnvironmentSettings { environments: Record<string, FlowEnvironment>; }
export type ValidationStatus = "pending" | "running" | "blocked" | "failed" | "ready";
export type EvidenceRequirementStatus = "satisfied" | "missing";
export interface EvidenceRequirementRow { flow_id: string; run_id?: string | null; requirement: string; status: EvidenceRequirementStatus; evidence_refs: string[]; }
export interface ValidationSynthesis { summary: string; run_report_count: number; flow_count: number; conclusions: string[]; blockers: string[]; gaps: string[]; open_questions: string[]; evidence_matrix?: EvidenceRequirementRow[]; }
export type ReleaseCheckStatus = ValidationStatus; export type ReleaseCheckSynthesis = ValidationSynthesis; export type ReleaseCheck = Validation; export type StartReleaseCheckRunsRequest = StartValidationRunsRequest; export type StartReleaseCheckRunsResponse = StartValidationRunsResponse;
export interface Validation { id: string; change_context: Record<string, unknown>; environment_key: string; flow_ids: string[]; report_ids: string[]; run_ids: string[]; status: ValidationStatus; synthesis?: ValidationSynthesis | null; created_at: string; updated_at: string; }
export interface StartValidationRunsRequest { change_context?: Record<string, unknown>; environment_key: string; flow_ids: string[]; report_ids: string[]; }
export interface StartValidationRunsResponse { validation: Validation; release_check?: Validation; runs: Run[]; flows: Flow[]; }
export interface WorkspaceReport {
  id: string;
  workspace_id: string;
  name: string;
  description: string | null;
  template: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface Flow {
  id: string;
  system_id?: string | null;
  workspace_id?: string | null;
  name: string;
  site_url: string;
  environments?: Record<string, FlowEnvironment>;
  goal: string;
  auth_hint?: string | null;
  success_hint?: string | null;
  report_template?: Record<string, unknown> | null;
  agent_count?: number | null;
  agent_roles?: string[] | null;
  created_at: string;
}

export interface Schedule {
  id: string; system_id: string;
  flow_id: string;
  flow_version: string | null;
  environment_key: string;
  enabled: boolean;
  cadence: "weekday_daily";
  local_time: string;
  timezone: string;
  next_run_at: string;
  last_scheduled_run_id: string | null;
  last_scheduled_run_status: ScheduleRunStatus | null;
  paused_reason: string | null;
  last_occurrence: ScheduledOccurrence | null;
  created_at: string;
  updated_at: string;
}

export interface ScheduledOccurrence {
  schedule_id: string;
  scheduled_for: string;
  status: ScheduleRunStatus;
  active_run_id: string | null;
  attempt_count: number;
  next_run_at: string;
  processed_at: string;
}

export type ScheduleRunStatus = "enqueued" | "skipped_overlap" | "failed_transient" | { run: Run["status"] };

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
  status: "initializing" | "running" | "done" | "blocked" | "stopped" | "failed";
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
  trigger?: "manual" | "scheduled";
  schedule_id?: string | null;
  scheduled_for?: string | null;
  environment_key?: string | null;
}

export type ManagerContainerSnapshot = components["schemas"]["ContainerStateSnapshot"]; export type ManagerReport = components["schemas"]["RuntimeReport"]; export type ManagerAgentReport = components["schemas"]["AgentReport"]; export type ManagerRuntimeArtifact = components["schemas"]["RuntimeArtifact"]; export type ManagerLangSmithInfo = components["schemas"]["LangSmithInfo"];
export type ManagerStatusResponse = components["schemas"]["StatusResponse"]; export type ManagerStartRequest = components["schemas"]["StartRequest"]; export type ManagerStartResponse = components["schemas"]["StartResponse"]; export type ManagerStopRequest = components["schemas"]["StopRequest"]; export type ManagerStopResponse = components["schemas"]["StopResponse"];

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
  phase: "queued" | "starting_agent" | "running_checks" | "collecting_evidence" | "report_ready";
  label: string;
  detail: string;
  state: "complete" | "active" | "pending" | "blocked";
  proof: string | null;
}

export type StoredRun = Run & { manager_current?: ManagerContainerSnapshot | null; manager_last_result?: ManagerReport | null; manager_langsmith?: ManagerLangSmithInfo | null; };
