import { requestApi } from "./apiClient";
import type { EnvironmentSettings } from "./apiTypes";
import type { SystemMember, SystemMemberRole } from "./systemAccessTypes";

export type TokenAttributeProfile = {
  requested_capabilities: string[];
  effective_capabilities: string[];
  can_request_write: boolean;
  updated_at: string | null;
};

export const systemApi = {
  getTokenAttributeProfile: () =>
    requestApi<TokenAttributeProfile>("/token-attribute-profile"),
  updateTokenAttributeProfile: (requested_capabilities: string[]) =>
    requestApi<TokenAttributeProfile>("/token-attribute-profile", {
      method: "PUT",
      body: JSON.stringify({ requested_capabilities }),
    }),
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
