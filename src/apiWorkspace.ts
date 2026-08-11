import { requestApi } from "./apiClient";
import type { SystemRecord } from "./systems";
import type {
  Workspace,
  WorkspaceMembership,
  WorkspaceMembershipRole,
} from "./workspaceAccessTypes";

export const workspaceApi = {
  listSystems: (workspaceId: string) =>
    requestApi<SystemRecord[]>(
      `/systems?workspace_id=${encodeURIComponent(workspaceId)}`,
    ),
  listWorkspaces: () => requestApi<Workspace[]>("/workspaces"),
  listWorkspaceMemberships: (workspaceId: string) =>
    requestApi<WorkspaceMembership[]>(
      `/workspaces/${encodeURIComponent(workspaceId)}/memberships`,
    ),
  createWorkspaceMembership: (
    workspaceId: string,
    userId: string,
    role: WorkspaceMembershipRole,
  ) =>
    requestApi<WorkspaceMembership>(
      `/workspaces/${encodeURIComponent(workspaceId)}/memberships`,
      { method: "POST", body: JSON.stringify({ user_id: userId, role }) },
    ),
  updateWorkspaceMembership: (
    workspaceId: string,
    userId: string,
    role: WorkspaceMembershipRole,
  ) =>
    requestApi<WorkspaceMembership>(
      `/workspaces/${encodeURIComponent(workspaceId)}/memberships/${encodeURIComponent(userId)}`,
      { method: "PATCH", body: JSON.stringify({ role }) },
    ),
  removeWorkspaceMembership: (workspaceId: string, userId: string) =>
    requestApi<void>(
      `/workspaces/${encodeURIComponent(workspaceId)}/memberships/${encodeURIComponent(userId)}`,
      { method: "DELETE" },
    ),
};
