import { requestApi } from "./apiClient";
import type { components as registryComponents } from "./generated/registry";
import type {
  Flow,
  ImmutableVersionRecord,
  SystemReport,
  WorkspaceReport,
} from "./apiTypes";

type FlowResponse = Omit<Flow, "report_ids"> & { report_ids?: string[] };
type CreateFlowRequest = registryComponents["schemas"]["CreateFlowRequest"];
type UpdateFlowRequest = registryComponents["schemas"]["UpdateFlowRequest"];

function normalizeFlow(flow: FlowResponse): Flow {
  return { ...flow, report_ids: flow.report_ids ?? [] };
}

export const workflowApi = {
  createFlow: async (flow: CreateFlowRequest) =>
    normalizeFlow(
      await requestApi<FlowResponse>("/flows", {
        method: "POST",
        body: JSON.stringify(flow),
      }),
    ),
  listFlows: async () =>
    (await requestApi<FlowResponse[]>("/flows")).map(normalizeFlow),
  getFlow: async (flowId: string) =>
    normalizeFlow(
      await requestApi<FlowResponse>(`/flows/${encodeURIComponent(flowId)}`),
    ),
  listReports: () => requestApi<SystemReport[]>("/reports"),
  updateFlow: async (flowId: string, flow: UpdateFlowRequest) =>
    normalizeFlow(
      await requestApi<FlowResponse>(`/flows/${encodeURIComponent(flowId)}`, {
        method: "PUT",
        body: JSON.stringify(flow),
      }),
    ),
  createFlowVersion: (flowId: string) =>
    requestApi<ImmutableVersionRecord>(
      `/flows/${encodeURIComponent(flowId)}/versions`,
      { method: "POST" },
    ),
  listFlowVersions: (flowId: string) =>
    requestApi<ImmutableVersionRecord[]>(
      `/flows/${encodeURIComponent(flowId)}/versions`,
    ),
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
  createReportVersion: (reportId: string) =>
    requestApi<ImmutableVersionRecord>(
      `/reports/${encodeURIComponent(reportId)}/versions`,
      { method: "POST" },
    ),
  listReportVersions: (reportId: string) =>
    requestApi<ImmutableVersionRecord[]>(
      `/reports/${encodeURIComponent(reportId)}/versions`,
    ),
  deleteWorkspaceReport: (workspaceId: string, reportId: string) =>
    requestApi<void>(
      `/workspaces/${encodeURIComponent(workspaceId)}/reports/${encodeURIComponent(reportId)}`,
      { method: "DELETE" },
    ),
};
