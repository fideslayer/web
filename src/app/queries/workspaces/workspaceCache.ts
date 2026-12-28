import type { QueryClient } from "@tanstack/react-query";
import { workspaceQueryKey } from "./workspaceQueryKey";
import type {
  Workspace,
  WorkspaceMutationContext,
} from "./types/workspaceTypes";

export async function updateWorkspaceCache(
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

export function restoreWorkspaceCache(
  queryClient: QueryClient,
  context: WorkspaceMutationContext | undefined,
) {
  queryClient.setQueryData(workspaceQueryKey, context?.previous);
}

export function refreshWorkspaces(queryClient: QueryClient) {
  return queryClient.invalidateQueries({ queryKey: workspaceQueryKey });
}
