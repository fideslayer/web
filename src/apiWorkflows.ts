import { requestApi } from "./apiClient";
import type { Flow, SystemReport, WorkspaceReport } from "./apiTypes";

export const workflowApi = {
  createFlow: (flow: Omit<Flow, "id" | "created_at">) =>
    requestApi<Flow>("/flows", { method: "POST", body: JSON.stringify(flow) }),
  listFlows: () => requestApi<Flow[]>("/flows"),
  getFlow: (flowId: string) =>
    requestApi<Flow>(`/flows/${encodeURIComponent(flowId)}`),
  listReports: () => requestApi<SystemReport[]>("/reports"),
  updateFlow: (
    flowId: string,
    flow: Pick<Flow, "name" | "skill" | "mermaid_flowchart">,
  ) =>
    requestApi<Flow>(`/flows/${encodeURIComponent(flowId)}`, {
      method: "PUT",
      body: JSON.stringify(flow),
    }),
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
