import { requestApi } from "./apiClient";
import type { SystemRecord } from "./systems";

export const workspaceApi = {
  listSystems: (workspaceId: string) =>
    requestApi<SystemRecord[]>(
      `/systems?workspace_id=${encodeURIComponent(workspaceId)}`,
    ),
};
