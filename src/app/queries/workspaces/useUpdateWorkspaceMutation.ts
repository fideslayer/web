import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateWorkspace } from "../../../generated/auth-service-client";
import {
  refreshWorkspaces,
  restoreWorkspaceCache,
  updateWorkspaceCache,
} from "./workspaceCache";
import { workspaceQueryKey } from "./workspaceQueryKey";
import type { Workspace } from "./types/workspaceTypes";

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
    onMutate: ({ workspaceId, name }) =>
      updateWorkspaceCache(queryClient, (current) =>
        current.map((workspace) =>
          workspace.id === workspaceId ? { ...workspace, name } : workspace,
        ),
      ),
    onError: (_, __, context) => restoreWorkspaceCache(queryClient, context),
    onSuccess: (workspace) => {
      queryClient.setQueryData<Workspace[]>(workspaceQueryKey, (current = []) =>
        current.map((item) => (item.id === workspace.id ? workspace : item)),
      );
    },
    onSettled: () => refreshWorkspaces(queryClient),
  });
}
