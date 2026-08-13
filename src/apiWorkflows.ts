import { requestApi } from "./apiClient";
import type { Flow, WorkspaceReport } from "./apiTypes";
import { registryClient } from "./generated/registry-client";

async function deleteFlow(flowId: string): Promise<void> {
  const { response } = await registryClient.DELETE("/api/v1/flows/{flow_id}", {
    params: { path: { flow_id: flowId } },
  });
  if (!response.ok) {
    throw new Error(
      `Registry returned HTTP ${String(response.status)} while deleting the Flow.`,
    );
  }
}

export const workflowApi = {
  createFlow: (flow: Omit<Flow, "id" | "created_at">) =>
    requestApi<Flow>("/flows", { method: "POST", body: JSON.stringify(flow) }),
  listFlows: () => requestApi<Flow[]>("/flows"),
  getFlow: (flowId: string) =>
    requestApi<Flow>(`/flows/${encodeURIComponent(flowId)}`),
  updateFlow: (flowId: string, flow: Pick<Flow, "name" | "goal">) =>
    requestApi<Flow>(`/flows/${encodeURIComponent(flowId)}`, {
      method: "PUT",
      body: JSON.stringify(flow),
    }),
  deleteFlow,
  listWorkspaceReports: (workspaceId: string) =>
    requestApi<WorkspaceReport[]>(
      `/workspaces/${encodeURIComponent(workspaceId)}/reports`,
    ),
  getWorkspaceReport: (workspaceId: string, reportId: string) =>
    requestApi<WorkspaceReport>(
      `/workspaces/${encodeURIComponent(workspaceId)}/reports/${encodeURIComponent(reportId)}`,
    ),
  createWorkspaceReport: (
    workspaceId: string,
    report: Pick<WorkspaceReport, "name" | "description" | "template">,
  ) =>
    requestApi<WorkspaceReport>(
      `/workspaces/${encodeURIComponent(workspaceId)}/reports`,
      { method: "POST", body: JSON.stringify(report) },
    ),
  updateWorkspaceReport: (
    workspaceId: string,
    reportId: string,
    report: Pick<WorkspaceReport, "name" | "description" | "template">,
  ) =>
    requestApi<WorkspaceReport>(
      `/workspaces/${encodeURIComponent(workspaceId)}/reports/${encodeURIComponent(reportId)}`,
      { method: "PUT", body: JSON.stringify(report) },
    ),
  deleteWorkspaceReport: (workspaceId: string, reportId: string) =>
    requestApi<void>(
      `/workspaces/${encodeURIComponent(workspaceId)}/reports/${encodeURIComponent(reportId)}`,
      { method: "DELETE" },
    ),
};
