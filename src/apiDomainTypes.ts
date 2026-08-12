import type { SystemAccessPolicy } from "./systemAccessTypes";
import type { Run } from "./apiEvidenceTypes";

export type EnvironmentRuntime = "docker" | "kubernetes";
export interface FlowEnvironment {
  access_policy?: SystemAccessPolicy | null;
  initial_prompt: string;
  runtime?: EnvironmentRuntime;
  site_url?: string | null;
  system_name?: string | null;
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
