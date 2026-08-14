import { useMutation, useQueryClient } from "@tanstack/react-query";
import { archiveWorkspace } from "../../../generated/auth-service-client";
import {
  refreshWorkspaces,
  restoreWorkspaceCache,
  updateWorkspaceCache,
} from "./workspaceCache";

export function useArchiveWorkspaceMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: archiveWorkspace,
    onMutate: (workspaceId) =>
      updateWorkspaceCache(queryClient, (current) =>
        current.filter((workspace) => workspace.id !== workspaceId),
      ),
    onError: (_, __, context) => restoreWorkspaceCache(queryClient, context),
    onSettled: () => refreshWorkspaces(queryClient),
  });
}
