import { cast } from "./type-assertions";
export type {
  EnvironmentSettings,
  Evidence,
  Flow,
  Validation,
  Run,
  RunProgressItem,
  Schedule,
  WorkspaceReport,
} from "./apiTypes";
import type {
  EnvironmentSettings,
  Evidence,
  Flow,
  Validation,
  Run,
  Schedule,
  StartValidationRunsRequest,
  StartValidationRunsResponse,
  WorkspaceReport,
} from "./apiTypes";
export type { SystemMember, SystemMemberRole } from "./systemAccessTypes";
import type { SystemMember, SystemMemberRole } from "./systemAccessTypes";
const API_BASE_URL =
  (typeof window !== "undefined" &&
    cast<Window & { __API_BASE_URL__?: string }>(window).__API_BASE_URL__) ||
  "";
const API_PATH_PREFIX = "/api/v1";
type AccessTokenProvider = () => Promise<string | null>;

let accessTokenProvider: AccessTokenProvider | null = null;
export function setAccessTokenProvider(provider: AccessTokenProvider | null) {
  accessTokenProvider = provider;
}
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(await auth0AuthHeaders()),
      ...init?.headers,
    },
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(parseApiErrorMessage(body, response.status));
  }
  if (response.status === 204) return cast<T>(undefined);
  return cast<T>(await response.json());
}
function requestApi<T>(path: string, init?: RequestInit): Promise<T> {
  return request<T>(`${API_PATH_PREFIX}${path}`, init);
}
async function auth0AuthHeaders() {
  const token = await accessTokenProvider?.();
  return token ? authHeaders(token) : {};
}

function parseApiErrorMessage(body: string, status: number) {
  if (!body) return `API request failed: HTTP ${status}`;
  try {
    const parsed = cast<{ error?: unknown }>(JSON.parse(body));
    if (typeof parsed.error === "string" && parsed.error.trim()) {
      return parsed.error.replace(/^bad request: /, "");
    }
  } catch {
    return body;
  }
  return body;
}
export const api = {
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
  getEnvironmentSettings: () =>
    requestApi<EnvironmentSettings>("/settings/environments"),

  updateEnvironmentSettings: (settings: EnvironmentSettings) =>
    requestApi<EnvironmentSettings>("/settings/environments", {
      method: "PUT",
      body: JSON.stringify(settings),
    }),

  listSystemMembers: (systemId: string) =>
    requestApi<SystemMember[]>(
      `/systems/${encodeURIComponent(systemId)}/members`,
    ),

  upsertSystemMember: (
    systemId: string,
    userId: string,
    role: SystemMemberRole,
  ) =>
    requestApi<SystemMember>(
      `/systems/${encodeURIComponent(systemId)}/members/${encodeURIComponent(userId)}`,
      {
        method: "PUT",
        body: JSON.stringify({ role }),
      },
    ),

  removeSystemMember: (systemId: string, userId: string) =>
    requestApi<SystemMember[]>(
      `/systems/${encodeURIComponent(systemId)}/members/${encodeURIComponent(userId)}`,
      {
        method: "DELETE",
      },
    ),

  deleteAccount: () => requestApi<void>("/account", { method: "DELETE" }),

  listSchedules: () => requestApi<Schedule[]>("/schedules"),

  listSystemSchedules: (systemId: string) =>
    requestApi<Schedule[]>(
      `/systems/${encodeURIComponent(systemId)}/schedules`,
    ),

  createSchedule: (
    schedule: Pick<
      Schedule,
      "flow_id" | "environment_key" | "local_time" | "timezone"
    >,
  ) =>
    requestApi<Schedule>("/schedules", {
      method: "POST",
      body: JSON.stringify(schedule),
    }),

  createSystemSchedule: (
    systemId: string,
    schedule: Pick<
      Schedule,
      "flow_id" | "environment_key" | "local_time" | "timezone"
    >,
  ) =>
    requestApi<Schedule>(`/systems/${encodeURIComponent(systemId)}/schedules`, {
      method: "POST",
      body: JSON.stringify(schedule),
    }),

  pauseSchedule: (scheduleId: string, reason: string) =>
    requestApi<Schedule>(`/schedules/${scheduleId}/pause`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    }),

  resumeSchedule: (scheduleId: string) =>
    requestApi<Schedule>(`/schedules/${scheduleId}/resume`, { method: "POST" }),

  listRuns: () => requestApi<Run[]>("/runs"),

  listValidations: () => requestApi<Validation[]>("/validations"),

  createValidation: (
    check: Pick<
      Validation,
      "change_context" | "environment_key" | "flow_ids"
    > & { run_ids?: string[] },
  ) =>
    requestApi<Validation>("/validations", {
      method: "POST",
      body: JSON.stringify(check),
    }),

  startValidationRuns: (request: StartValidationRunsRequest) =>
    requestApi<StartValidationRunsResponse>("/validations/start", {
      method: "POST",
      body: JSON.stringify(request),
    }),

  getEvidence: (runId: string) =>
    requestApi<Evidence>(`/runs/${runId}/evidence`),

  startRun: (flowId: string, environmentKey?: string | null) =>
    requestApi<Run>(
      `/runs/${flowId}/start`,
      environmentKey
        ? {
            method: "POST",
            body: JSON.stringify({ environment_key: environmentKey }),
          }
        : { method: "POST" },
    ),

  stopRun: (runId: string) =>
    requestApi<Run>(`/runs/${runId}/stop`, {
      method: "POST",
      body: JSON.stringify({}),
    }).then(() => ({ stopping: true })),

  review: (
    runId: string,
    decision: "pass" | "block" | "exception",
    note: string,
  ) =>
    requestApi<Run>(`/runs/${runId}/review`, {
      method: "POST",
      body: JSON.stringify({ decision, note }),
    }),

  archiveRun: (runId: string) =>
    requestApi<Run>(`/runs/${runId}/archive`, { method: "POST" }),

  unarchiveRun: (runId: string) =>
    requestApi<Run>(`/runs/${runId}/unarchive`, { method: "POST" }),
};

function authHeaders(authToken: string) {
  return { Authorization: `Bearer ${authToken}` };
}
