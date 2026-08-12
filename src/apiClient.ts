import type { EnvironmentSettings, Flow, WorkspaceReport } from "./apiTypes";
import type { SystemMember, SystemMemberRole } from "./systemAccessTypes";

export { setAccessTokenProvider } from "./apiRequest";
import { requestApi } from "./apiRequest";
import { runApi } from "./apiRunClient";

const systemPath = (systemId: string) =>
  `/systems/${encodeURIComponent(systemId)}`;
const reportPath = (workspaceId: string, reportId?: string) => {
  const path = `/workspaces/${encodeURIComponent(workspaceId)}/reports`;
  return reportId ? `${path}/${encodeURIComponent(reportId)}` : path;
};

export const api = {
  createFlow: (flow: Omit<Flow, "id" | "created_at">) =>
    requestApi<Flow>("/flows", { method: "POST", body: JSON.stringify(flow) }),
  listFlows: () => requestApi<Flow[]>("/flows"),
  listWorkspaceReports: (workspaceId: string) =>
    requestApi<WorkspaceReport[]>(reportPath(workspaceId)),
  getWorkspaceReport: (workspaceId: string, reportId: string) =>
    requestApi<WorkspaceReport>(reportPath(workspaceId, reportId)),
  createWorkspaceReport: (
    workspaceId: string,
    report: Pick<WorkspaceReport, "name" | "description" | "template">,
  ) =>
    requestApi<WorkspaceReport>(reportPath(workspaceId), {
      method: "POST",
      body: JSON.stringify(report),
    }),
  updateWorkspaceReport: (
    workspaceId: string,
    reportId: string,
    report: Pick<WorkspaceReport, "name" | "description" | "template">,
  ) =>
    requestApi<WorkspaceReport>(reportPath(workspaceId, reportId), {
      method: "PUT",
      body: JSON.stringify(report),
    }),
  deleteWorkspaceReport: (workspaceId: string, reportId: string) =>
    requestApi<void>(reportPath(workspaceId, reportId), { method: "DELETE" }),
  getEnvironmentSettings: () =>
    requestApi<EnvironmentSettings>("/settings/environments"),
  updateEnvironmentSettings: (settings: EnvironmentSettings) =>
    requestApi<EnvironmentSettings>("/settings/environments", {
      method: "PUT",
      body: JSON.stringify(settings),
    }),
  listSystemMembers: (systemId: string) =>
    requestApi<SystemMember[]>(`${systemPath(systemId)}/members`),
  upsertSystemMember: (
    systemId: string,
    userId: string,
    role: SystemMemberRole,
  ) =>
    requestApi<SystemMember>(
      `${systemPath(systemId)}/members/${encodeURIComponent(userId)}`,
      { method: "PUT", body: JSON.stringify({ role }) },
    ),
  removeSystemMember: (systemId: string, userId: string) =>
    requestApi<SystemMember[]>(
      `${systemPath(systemId)}/members/${encodeURIComponent(userId)}`,
      { method: "DELETE" },
    ),
  deleteAccount: () => requestApi<void>("/account", { method: "DELETE" }),
  ...runApi,
};
