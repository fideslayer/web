import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createWorkspace } from "../../../generated/auth-service-client";
import {
  refreshWorkspaces,
  restoreWorkspaceCache,
  updateWorkspaceCache,
} from "./workspaceCache";
import { workspaceQueryKey } from "./workspaceQueryKey";
import type { Workspace } from "./types/workspaceTypes";

export function useCreateWorkspaceMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createWorkspace,
    onMutate: async (name) => {
      const optimisticWorkspace: Workspace = {
        archived_at: null,
        created_at: "",
        created_by: "pending",
        id: `pending-${Date.now()}`,
        name,
        updated_at: "",
      };
      const context = await updateWorkspaceCache(queryClient, (current) => [
        ...current,
        optimisticWorkspace,
      ]);
      return { ...context, optimisticId: optimisticWorkspace.id };
    },
    onError: (_, __, context) => restoreWorkspaceCache(queryClient, context),
    onSuccess: (workspace, _, context) => {
      queryClient.setQueryData<Workspace[]>(workspaceQueryKey, (current = []) =>
        current.map((item) =>
          item.id === context?.optimisticId ? workspace : item,
        ),
      );
    },
    onSettled: () => refreshWorkspaces(queryClient),
  });
}
