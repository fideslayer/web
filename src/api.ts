export type { EnvironmentSettings, Evidence, Flow, ReleaseCheck, Run, RunProgressItem, Schedule } from "./apiTypes";
import type { EnvironmentSettings, Evidence, Flow, ReleaseCheck, Run, Schedule } from "./apiTypes";
export type { SystemMember, SystemMemberRole } from "./systemAccessTypes";
import type { SystemMember, SystemMemberRole } from "./systemAccessTypes";

const API_BASE_URL =
  (typeof window !== "undefined" && (window as Window & { __API_BASE_URL__?: string }).__API_BASE_URL__) || "";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...init?.headers,
    },
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(parseApiErrorMessage(body, response.status));
  }

  return (await response.json()) as T;
}

function parseApiErrorMessage(body: string, status: number) {
  if (!body) return `API request failed: HTTP ${status}`;
  try {
    const parsed = JSON.parse(body) as { error?: unknown };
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
    request<Flow>("/api/flows", {
      method: "POST",
      body: JSON.stringify(flow),
    }),

  listFlows: () => request<Flow[]>("/api/flows"),

  getEnvironmentSettings: () => request<EnvironmentSettings>("/api/settings/environments"),

  updateEnvironmentSettings: (settings: EnvironmentSettings) =>
    request<EnvironmentSettings>("/api/settings/environments", {
      method: "PUT",
      body: JSON.stringify(settings),
    }),

  listSystemMembers: (systemId: string, currentUserId: string) =>
    request<SystemMember[]>(`/api/systems/${encodeURIComponent(systemId)}/members`, {
      headers: principalHeaders(currentUserId),
    }),

  upsertSystemMember: (systemId: string, userId: string, role: SystemMemberRole, currentUserId: string) =>
    request<SystemMember>(`/api/systems/${encodeURIComponent(systemId)}/members/${encodeURIComponent(userId)}`, {
      method: "PUT",
      headers: principalHeaders(currentUserId),
      body: JSON.stringify({ role }),
    }),

  removeSystemMember: (systemId: string, userId: string, currentUserId: string) =>
    request<SystemMember[]>(`/api/systems/${encodeURIComponent(systemId)}/members/${encodeURIComponent(userId)}`, {
      method: "DELETE",
      headers: principalHeaders(currentUserId),
    }),

  listSchedules: () => request<Schedule[]>("/api/schedules"),

  createSchedule: (schedule: Pick<Schedule, "flow_id" | "environment_key" | "local_time" | "timezone">) =>
    request<Schedule>("/api/schedules", {
      method: "POST",
      body: JSON.stringify(schedule),
    }),

  pauseSchedule: (scheduleId: string, reason: string) =>
    request<Schedule>(`/api/schedules/${scheduleId}/pause`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    }),

  resumeSchedule: (scheduleId: string) => request<Schedule>(`/api/schedules/${scheduleId}/resume`, { method: "POST" }),

  listRuns: () => request<Run[]>("/api/runs"),

  listReleaseChecks: () => request<ReleaseCheck[]>("/api/release-checks"),

  createReleaseCheck: (check: Pick<ReleaseCheck, "change_context" | "environment_key" | "flow_ids">) =>
    request<ReleaseCheck>("/api/release-checks", {
      method: "POST",
      body: JSON.stringify(check),
    }),

  getEvidence: (runId: string) => request<Evidence>(`/api/runs/${runId}/evidence`),

  startRun: (flowId: string, environmentKey?: string | null) =>
    request<Run>(`/api/runs/${flowId}/start`, environmentKey ? {
      method: "POST",
      body: JSON.stringify({ environment_key: environmentKey }),
    } : { method: "POST" }),

  stopRun: (runId: string) =>
    request<Run>(`/api/runs/${runId}/stop`, {
      method: "POST",
      body: JSON.stringify({}),
    }).then(() => ({ stopping: true })),

  review: (runId: string, decision: "pass" | "block" | "exception", note: string) =>
    request<Run>(`/api/runs/${runId}/review`, {
      method: "POST",
      body: JSON.stringify({ decision, note }),
    }),

  archiveRun: (runId: string) => request<Run>(`/api/runs/${runId}/archive`, { method: "POST" }),

  unarchiveRun: (runId: string) => request<Run>(`/api/runs/${runId}/unarchive`, { method: "POST" }),
};

function principalHeaders(userId: string) {
  return { "x-startup-user-id": userId };
}
