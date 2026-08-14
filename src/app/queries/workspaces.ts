import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { QueryClient } from "@tanstack/react-query";
import {
  archiveWorkspace,
  createWorkspace,
  listWorkspaces,
  updateWorkspace,
} from "../../generated/auth-service-client";
import type { components } from "../../generated/auth-service";

type Workspace = components["schemas"]["Workspace"];
type WorkspaceCache = Workspace[] | undefined;
type WorkspaceMutationContext = { previous: WorkspaceCache };

const workspaceQueryKey = ["workspaces"] as const;

export function useWorkspacesQuery(enabled = true) {
  return useQuery({
    queryKey: workspaceQueryKey,
    queryFn: listWorkspaces,
    enabled,
  });
}

async function updateWorkspaceCache(
  queryClient: QueryClient,
  update: (workspaces: Workspace[]) => Workspace[],
): Promise<WorkspaceMutationContext> {
  await queryClient.cancelQueries({ queryKey: workspaceQueryKey });
  const previous = queryClient.getQueryData<Workspace[]>(workspaceQueryKey);
  queryClient.setQueryData<Workspace[]>(workspaceQueryKey, (current = []) =>
    update(current),
  );
  return { previous };
}

function restoreWorkspaceCache(
  queryClient: QueryClient,
  context: WorkspaceMutationContext | undefined,
) {
  queryClient.setQueryData(workspaceQueryKey, context?.previous);
}

function refreshWorkspaces(queryClient: QueryClient) {
  return queryClient.invalidateQueries({ queryKey: workspaceQueryKey });
}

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
