import type { SystemApprovalScope, SystemRecord } from "../../../../systems";

export function isSystemApprovalScope(
  value: string | null,
): value is SystemApprovalScope {
  return value === "head_commit" || value === "pull_request";
}

// Older registries omit approval_scope; the default is head_commit.
export function systemApprovalScope(
  system: Pick<SystemRecord, "approval_scope">,
): SystemApprovalScope {
  return system.approval_scope === "pull_request"
    ? "pull_request"
    : "head_commit";
}
