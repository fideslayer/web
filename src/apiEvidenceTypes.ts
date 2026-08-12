import type { components } from "./generated/runtime-agent-manager";
import type {
  AdapterStatusSnapshot,
  ParallelismReview,
  ParentReviewResult,
  RunComparison,
  RunTimelineEvent,
  TraceReviewStatus,
} from "./evidenceTypes";
import type { ArtifactReference } from "./apiArtifactTypes";

export interface Run {
  id: string;
  flow_id: string;
  status:
    "initializing" | "running" | "done" | "blocked" | "stopped" | "failed";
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
export type ManagerContainerSnapshot =
  components["schemas"]["ContainerStateSnapshot"];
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
