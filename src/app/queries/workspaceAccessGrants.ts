import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  deleteWorkspaceAccessGrant,
  listWorkspaceAccessGrants,
  replaceWorkspaceAccessGrant,
} from "../../generated/auth-service-client";
import type { components } from "../../generated/auth-service";

type WorkspacePermission = components["schemas"]["WorkspacePermission"];

const queryKey = (workspaceId: string) =>
  ["workspace-access-grants", workspaceId] as const;

export function useWorkspaceAccessGrantsQuery(workspaceId: string | null) {
  return useQuery({
    queryKey: queryKey(workspaceId ?? ""),
    queryFn: () => listWorkspaceAccessGrants(workspaceId!),
    enabled: Boolean(workspaceId),
  });
}

export function useReplaceWorkspaceAccessGrantMutation(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      userId,
      permissions,
    }: {
      userId: string;
      permissions: WorkspacePermission[];
    }) => replaceWorkspaceAccessGrant(workspaceId, userId, permissions),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKey(workspaceId) }),
  });
}

export function useDeleteWorkspaceAccessGrantMutation(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) =>
      deleteWorkspaceAccessGrant(workspaceId, userId),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKey(workspaceId) }),
  });
}
