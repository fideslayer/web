import { requestApi } from "../api-client/apiClient";
import {
  normalizeEnvironmentSettings,
  serializeEnvironmentSettings,
} from "../environment-settings/environmentSettingsNormalization";
import type {
  EnvironmentSettings,
  EnvironmentSettingsResponse,
} from "../apiTypes";
import type { SystemRecord } from "../system-records/systems";
import type {
  SystemMember,
  SystemMemberRole,
} from "../system-access/systemAccessTypes";

export type TokenAttributeProfile = {
  requested_capabilities: string[];
  effective_capabilities: string[];
  can_request_write: boolean;
  updated_at: string | null;
};

/** Reason that makes one pull request commit not applicable. */
export type NotApplicableView = {
  pr_number: number;
  head_sha: string;
  reason: string;
};

/**
 * Adds the `repository_hint` query value (owner/name) to a path that already has a `?`.
 * Nothing is added when empty.
 */
export const withRepositoryHint = (path: string, repository: string) =>
  repository
    ? `${path}&repository_hint=${encodeURIComponent(repository)}`
    : path;

export const systemApi = {
  getNotApplicable: (
    systemId: string,
    pr: string,
    sha: string,
    repository: string,
  ) =>
    requestApi<NotApplicableView>(
      withRepositoryHint(
        `/systems/${encodeURIComponent(systemId)}/pr-validations/not-applicable?pr_number=${encodeURIComponent(pr)}&sha=${encodeURIComponent(sha)}`,
        repository,
      ),
    ),
  getSystem: (systemId: string) =>
    requestApi<SystemRecord>(`/systems/${encodeURIComponent(systemId)}`),
  updateSystem: (systemId: string, name: string) =>
    requestApi<SystemRecord>(`/systems/${encodeURIComponent(systemId)}`, {
      method: "PUT",
      body: JSON.stringify({ name }),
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
