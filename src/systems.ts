export type SystemApprovalScope = "head_commit" | "pull_request";

export interface SystemRecord {
  id: string;
  name: string;
  workspace_id?: string;
  approval_scope?: SystemApprovalScope;
  pr_gate_enforcement?: boolean;
}
