import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  archiveWorkspace,
  createWorkspace,
  listWorkspaces,
  updateWorkspace,
} from "../../generated/auth-service-client";
import type { components } from "../../generated/auth-service";

type Workspace = components["schemas"]["Workspace"];

const workspaceQueryKey = ["workspaces"] as const;

export function useWorkspacesQuery(enabled = true) {
  return useQuery({
    queryKey: workspaceQueryKey,
    queryFn: listWorkspaces,
    enabled,
  });
}

export function useCreateWorkspaceMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createWorkspace,
    onSuccess: (workspace) => {
      queryClient.setQueryData<Workspace[]>(
        workspaceQueryKey,
        (current = []) => [...current, workspace],
      );
    },
  });
}

export function useUpdateWorkspaceMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      workspaceId,
      name,
    }: {
      workspaceId: string;
      name: string;
    }) => updateWorkspace(workspaceId, name),
    onSuccess: (workspace) => {
      queryClient.setQueryData<Workspace[]>(workspaceQueryKey, (current = []) =>
        current.map((item) => (item.id === workspace.id ? workspace : item)),
      );
    },
  });
}

export function useArchiveWorkspaceMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: archiveWorkspace,
    onSuccess: (_, workspaceId) => {
      queryClient.setQueryData<Workspace[]>(workspaceQueryKey, (current = []) =>
        current.filter((workspace) => workspace.id !== workspaceId),
      );
    },
  });
}
