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

/** A GitHub repository that a System links. The registry gives it a string repository_id. */
export type GithubRepository = {
  system_id: string;
  repository_id: string;
  repository: string;
};

/** Adds the registry repository_id query parameter when the page knows it. */
export function withRepositoryId(
  path: string,
  repositoryId: string | undefined,
) {
  return repositoryId === undefined
    ? path
    : `${path}&repository_id=${encodeURIComponent(repositoryId)}`;
}

export const systemApi = {
  listGithubRepositories: (systemId: string) =>
    requestApi<GithubRepository[]>(
      `/systems/${encodeURIComponent(systemId)}/github-repositories`,
    ),
  getNotApplicable: (
    systemId: string,
    pr: string,
    sha: string,
    repositoryId?: string,
  ) =>
    requestApi<NotApplicableView>(
      withRepositoryId(
        `/systems/${encodeURIComponent(systemId)}/pr-validations/not-applicable?pr_number=${encodeURIComponent(pr)}&sha=${encodeURIComponent(sha)}`,
        repositoryId,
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
