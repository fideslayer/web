import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { workspaceApi } from "../../apiWorkspace";
import type { WorkspaceMembershipRole } from "../../workspaceAccessTypes";

const queryKeys = {
  memberships: (workspaceId: string) =>
    ["workspace-memberships", workspaceId] as const,
  workspaces: ["workspaces"] as const,
};

export function useWorkspacesQuery() {
  return useQuery({
    queryKey: queryKeys.workspaces,
    queryFn: workspaceApi.listWorkspaces,
  });
}

export function useWorkspaceMembershipsQuery(workspaceId: string | null) {
  return useQuery({
    queryKey: queryKeys.memberships(workspaceId ?? ""),
    queryFn: () => workspaceApi.listWorkspaceMemberships(workspaceId!),
    enabled: Boolean(workspaceId),
  });
}

export function useCreateWorkspaceMembershipMutation(workspaceId: string) {
  return useWorkspaceMembershipMutation(
    workspaceId,
    workspaceApi.createWorkspaceMembership,
  );
}

export function useUpdateWorkspaceMembershipMutation(workspaceId: string) {
  return useWorkspaceMembershipMutation(
    workspaceId,
    workspaceApi.updateWorkspaceMembership,
  );
}

export function useRemoveWorkspaceMembershipMutation(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) =>
      workspaceApi.removeWorkspaceMembership(workspaceId, userId),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: queryKeys.memberships(workspaceId),
      }),
  });
}

function useWorkspaceMembershipMutation(
  workspaceId: string,
  mutateMembership: (
    workspaceId: string,
    userId: string,
    role: WorkspaceMembershipRole,
  ) => Promise<unknown>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      userId,
      role,
    }: {
      userId: string;
      role: WorkspaceMembershipRole;
    }) => mutateMembership(workspaceId, userId, role),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: queryKeys.memberships(workspaceId),
      }),
  });
}
