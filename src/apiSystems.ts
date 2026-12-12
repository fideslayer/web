import { requestApi } from "./apiClient";
import {
  normalizeEnvironmentSettings,
  serializeEnvironmentSettings,
} from "./environmentSettingsNormalization";
import type {
  EnvironmentSettings,
  EnvironmentSettingsResponse,
} from "./apiTypes";
import type { SystemApprovalScope, SystemRecord } from "./systems";
import type { SystemMember, SystemMemberRole } from "./systemAccessTypes";

export type TokenAttributeProfile = {
  requested_capabilities: string[];
  effective_capabilities: string[];
  can_request_write: boolean;
  updated_at: string | null;
};

export const systemApi = {
  getSystem: (systemId: string) =>
    requestApi<SystemRecord>(`/systems/${encodeURIComponent(systemId)}`),
  updateSystem: (
    systemId: string,
    name: string,
    approvalScope?: SystemApprovalScope,
  ) =>
    requestApi<SystemRecord>(`/systems/${encodeURIComponent(systemId)}`, {
      method: "PUT",
      // JSON.stringify drops an undefined approval_scope, so renames send only name.
      body: JSON.stringify({ name, approval_scope: approvalScope }),
    }),
  setPrGateEnforcement: (
    systemId: string,
    name: string,
    enforcement: boolean,
  ) =>
    requestApi<SystemRecord>(`/systems/${encodeURIComponent(systemId)}`, {
      method: "PUT",
      body: JSON.stringify({ name, pr_gate_enforcement: enforcement }),
    }),
  getTokenAttributeProfile: () =>
    requestApi<TokenAttributeProfile>("/token-attribute-profile"),
  updateTokenAttributeProfile: (requested_capabilities: string[]) =>
    requestApi<TokenAttributeProfile>("/token-attribute-profile", {
      method: "PUT",
      body: JSON.stringify({ requested_capabilities }),
    }),
  getEnvironmentSettings: async (workspaceId: string) =>
    normalizeEnvironmentSettings(
      await requestApi<EnvironmentSettingsResponse>(
        `/settings/environments?workspace_id=${encodeURIComponent(workspaceId)}`,
      ),
    ),
  updateEnvironmentSettings: async (
    workspaceId: string,
    settings: EnvironmentSettings,
  ) =>
    normalizeEnvironmentSettings(
      await requestApi<EnvironmentSettingsResponse>(
        `/settings/environments?workspace_id=${encodeURIComponent(workspaceId)}`,
        {
          method: "PUT",
          body: JSON.stringify(serializeEnvironmentSettings(settings)),
        },
      ),
    ),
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
