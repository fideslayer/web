import { requestApi } from "./apiClient";
import type { SystemRecord } from "./systems";

export const workspaceApi = {
  exportWorkspace: (workspaceId: string) =>
    requestApi<unknown>(
      `/workspaces/${encodeURIComponent(workspaceId)}/export`,
    ),
  importWorkspace: (workspaceId: string, snapshot: unknown) =>
    requestApi<void>(`/workspaces/${encodeURIComponent(workspaceId)}/import`, {
      body: JSON.stringify(snapshot),
      method: "POST",
    }),
  listSystems: (workspaceId: string) =>
    requestApi<SystemRecord[]>(
      `/systems?workspace_id=${encodeURIComponent(workspaceId)}`,
    ),
};
