import type { components } from "./generated/runtime-agent-manager";

export interface Flow {
  id: string;
  name: string;
  target_url: string;
  goal: string;
  auth_hint?: string | null;
  success_hint?: string | null;
  report_template?: Record<string, unknown> | null;
  created_at: string;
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
  review_decision: "pass" | "exception" | null;
  review_note: string | null;
  created_at: string;
  finished_at: string | null;
  reviewed_at: string | null;
  archived_at: string | null;
}

export type ManagerContainerSnapshot = components["schemas"]["ContainerStateSnapshot"];
export type ManagerReport = components["schemas"]["RuntimeReport"];
export type ManagerAgentReport = components["schemas"]["AgentReport"];
export type ManagerRuntimeArtifact = components["schemas"]["RuntimeArtifact"];
export type ManagerLangSmithInfo = components["schemas"]["LangSmithInfo"];
export type ManagerStatusResponse = components["schemas"]["StatusResponse"];
export type ManagerStartRequest = components["schemas"]["StartRequest"];
export type ManagerStartResponse = components["schemas"]["StartResponse"];
export type ManagerStopRequest = components["schemas"]["StopRequest"];
export type ManagerStopResponse = components["schemas"]["StopResponse"];

export interface Evidence {
  run: Run;
  logs: string[];
  artifacts: ManagerRuntimeArtifact[];
  artifact_summary: EvidenceArtifactSummary[];
  run_timeline: RunTimelineEvent[];
  trace: TraceReviewStatus;
  langsmith: ManagerLangSmithInfo | null;
  manager: {
    current: ManagerContainerSnapshot | null;
    last_result: ManagerReport | null;
  };
}

export interface EvidenceArtifactSummary {
  kind: string;
  label: string;
  status: "ready" | "missing";
  url: string | null;
  reason: string | null;
}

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

export type StoredRun = Run & {
  manager_current?: ManagerContainerSnapshot | null;
  manager_last_result?: ManagerReport | null;
  manager_langsmith?: ManagerLangSmithInfo | null;
};
