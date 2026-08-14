import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createWorkspaceInvitation,
  listWorkspaceInvitations,
  revokeWorkspaceInvitation,
  type CreateWorkspaceInvitationInput,
} from "../../auth/workspace-invitations";

export const workspaceInvitationQueryKey = (workspaceId: string) =>
  ["workspace-invitations", workspaceId] as const;

export function useWorkspaceInvitationsQuery(workspaceId: string | null) {
  return useQuery({
    queryKey: workspaceInvitationQueryKey(workspaceId ?? ""),
    queryFn: () => listWorkspaceInvitations(workspaceId ?? ""),
    enabled: Boolean(workspaceId),
  });
}

export function useCreateWorkspaceInvitationMutation(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateWorkspaceInvitationInput) =>
      createWorkspaceInvitation(workspaceId, input),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: workspaceInvitationQueryKey(workspaceId),
      }),
  });
}

export function useRevokeWorkspaceInvitationMutation(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (invitationId: string) =>
      revokeWorkspaceInvitation(workspaceId, invitationId),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: workspaceInvitationQueryKey(workspaceId),
      }),
  });
}
