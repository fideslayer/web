import { requestApi } from "../api-client/apiClient";
import type { components as registryComponents } from "../generated/registry";
import type {
  CreateReportRequest,
  Flow,
  ImmutableVersionRecord,
  SystemReport,
  UpdateReportRequest,
} from "../apiTypes";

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
  getReport: (reportId: string) =>
    requestApi<SystemReport>(`/reports/${encodeURIComponent(reportId)}`),
  createReport: (report: CreateReportRequest) =>
    requestApi<SystemReport>("/reports", {
      method: "POST",
      body: JSON.stringify(report),
    }),
  updateReport: (reportId: string, report: UpdateReportRequest) =>
    requestApi<SystemReport>(`/reports/${encodeURIComponent(reportId)}`, {
      method: "PUT",
      body: JSON.stringify(report),
    }),
  deleteReport: (reportId: string) =>
    requestApi<SystemReport>(`/reports/${encodeURIComponent(reportId)}`, {
      method: "DELETE",
    }),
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
  createReportVersion: (reportId: string) =>
    requestApi<ImmutableVersionRecord>(
      `/reports/${encodeURIComponent(reportId)}/versions`,
      { method: "POST" },
    ),
  listReportVersions: (reportId: string) =>
    requestApi<ImmutableVersionRecord[]>(
      `/reports/${encodeURIComponent(reportId)}/versions`,
    ),
};
