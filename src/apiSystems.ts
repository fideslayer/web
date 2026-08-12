import { requestApi } from "./apiClient";
import type { EnvironmentSettings } from "./apiTypes";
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
};
