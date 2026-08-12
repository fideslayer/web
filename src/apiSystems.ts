import { requestApi } from "./apiClient";
import type { EnvironmentSettings, Schedule } from "./apiTypes";
import type { SystemMember, SystemMemberRole } from "./systemAccessTypes";

export const systemApi = {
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
      { method: "PUT", body: JSON.stringify({ role }) },
    ),
  removeSystemMember: (systemId: string, userId: string) =>
    requestApi<SystemMember[]>(
      `/systems/${encodeURIComponent(systemId)}/members/${encodeURIComponent(userId)}`,
      { method: "DELETE" },
    ),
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
};
