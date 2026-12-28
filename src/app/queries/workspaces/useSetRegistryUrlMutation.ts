import { useMutation, useQueryClient } from "@tanstack/react-query";
import { setWorkspaceRegistryUrl } from "../../../generated/auth-service-client";
import {
  refreshWorkspaces,
  restoreWorkspaceCache,
  updateWorkspaceCache,
} from "./workspaceCache";
import { workspaceQueryKey } from "./workspaceQueryKey";
import type { Workspace } from "./types/workspaceTypes";

export function useSetRegistryUrlMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      workspaceId,
      registryUrl,
    }: {
      workspaceId: string;
      registryUrl: string | null;
    }) => setWorkspaceRegistryUrl(workspaceId, registryUrl),
    onMutate: ({ workspaceId, registryUrl }) =>
      updateWorkspaceCache(queryClient, (current) =>
        current.map((workspace) =>
          workspace.id === workspaceId
            ? { ...workspace, registry_url: registryUrl }
            : workspace,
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
