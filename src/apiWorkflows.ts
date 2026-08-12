import { requestApi } from "./apiClient";
import type { Flow, WorkspaceReport } from "./apiTypes";

export const workflowApi = {
  createFlow: (flow: Omit<Flow, "id" | "created_at">) =>
    requestApi<Flow>("/flows", { method: "POST", body: JSON.stringify(flow) }),
  listFlows: () => requestApi<Flow[]>("/flows"),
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
