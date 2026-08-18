import type { EnvironmentRef } from "./apiTypes";
import type { Run } from "./apiTypes";

export interface RunTimelineEvent {
  event_type: string;
  label: string;
  occurred_at: string | null;
  source: string;
  artifact_url: string | null;
  detail: string | null;
}

export interface TraceReviewStatus {
  trace_status: "available" | "partial" | "unavailable";
  trace_status_reason: string | null;
  remote_trace_export_status: "available" | "unavailable";
  remote_trace_export_status_reason: string | null;
  trace_correlation_status: "available" | "degraded";
  trace_correlation_status_reason: string | null;
  trace_id: string | null;
  traceparent: string | null;
  harness_job_id: string | null;
}

export interface RunComparison {
  verdict: "improved" | "regressed" | "unchanged" | "inconclusive";
  current_run_id: string;
  baseline_run_id: string | null;
  comparison_key: ComparisonKey;
  baseline_selection: BaselineSelection;
  baseline_run: ComparisonRunSummary | null;
  current_run: ComparisonRunSummary;
  meaningful_changes: MeaningfulChange[];
  evidence_links: ComparisonEvidenceLink[];
  recommended_action:
    "no_action" | "investigate" | "rerun" | "block_release" | "manual_review";
  comparison_status: "complete" | "partial" | "degraded" | "inconclusive";
  reason: string | null;
}

interface ComparisonKey {
  flow_id: string;
  flow_version: string;
  environment: EnvironmentRef;
}

interface BaselineSelection {
  strategy: string;
  selected_completed_at: string | null;
  reason: string | null;
}

interface ComparisonRunSummary {
  run_id: string;
  status: Run["status"];
  agent_result: number | null;
  environment: EnvironmentRef;
  completed_at: string | null;
}

interface MeaningfulChange {
  change_type: string;
  label: string;
  baseline: string | null;
  current: string | null;
}

interface ComparisonEvidenceLink {
  label: string;
  current_url: string | null;
  baseline_url: string | null;
}

export interface ParallelismReview {
  agent_policy: AgentPolicy;
  agent_outcomes: AgentOutcome[];
  merge_notes: string[];
  parallelism_status: "complete" | "degraded" | "single_agent";
}

interface AgentPolicy {
  requested_agent_count: number;
  effective_agent_count: number;
  roles: AgentRoleAssignment[];
  parallelism_status: "complete" | "degraded" | "single_agent";
  degraded_reason: string | null;
}

interface AgentRoleAssignment {
  agent_run_id: string;
  role: string;
  mission: string;
}

interface AgentOutcome {
  agent_run_id: string;
  role: string;
  status: string;
  verdict: string | null;
  summary: string | null;
  evidence_refs: string[];
  degraded_reason: string | null;
}

export interface ParentReviewResult {
  verdict: "pass" | "blocked" | "degraded" | "needs_human_review";
  recommended_action: RunComparison["recommended_action"];
  summary: string;
  agent_outcomes: AgentOutcome[];
  merge_notes: string[];
}

export interface AdapterStatusSnapshot {
  adapter_status: "available" | "degraded" | "unavailable" | "not_applicable";
  namespace: string | null;
  job_name: string | null;
  job_status:
    | "pending"
    | "running"
    | "complete"
    | "failed"
    | "timed_out"
    | "unknown"
    | "not_applicable";
  pod_status_summary: string | null;
  artifact_status: "available" | "degraded" | "missing" | "not_applicable";
  last_transition_at: string | null;
  reason: string | null;
  message: string | null;
  diagnostic_refs: string[];
}
