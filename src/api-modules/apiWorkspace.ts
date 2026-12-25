import { requestApi } from "../api-client/apiClient";
import type { RegistryWorkspaceImportPlan } from "../workspace-import/workspaceImportPlan";
import type { SystemRecord } from "../system-records/systems";

export const workspaceApi = {
  exportWorkspace: (workspaceId: string) =>
    requestApi<unknown>(
      `/workspaces/${encodeURIComponent(workspaceId)}/export`,
    ),
  planWorkspaceImport: (workspaceId: string, document: unknown) =>
    requestApi<RegistryWorkspaceImportPlan>(
      `/workspaces/${encodeURIComponent(workspaceId)}/import/plan`,
      { body: JSON.stringify(document), method: "POST" },
    ),
  decideWorkspaceImport: (
    workspaceId: string,
    planId: string,
    decision: "approve" | "deny",
  ) =>
    requestApi<unknown>(
      `/workspaces/${encodeURIComponent(workspaceId)}/import/plans/${encodeURIComponent(planId)}/decision`,
      { body: JSON.stringify({ decision }), method: "POST" },
    ),
  /** Every system the signed-in person may see, across workspaces. */
  listVisibleSystems: () => requestApi<SystemRecord[]>("/systems"),
  listSystems: (workspaceId: string) =>
    requestApi<SystemRecord[]>(
      `/systems?workspace_id=${encodeURIComponent(workspaceId)}`,
    ),
};
