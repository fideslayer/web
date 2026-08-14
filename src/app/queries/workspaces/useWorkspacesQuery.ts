import { useQuery } from "@tanstack/react-query";
import { listWorkspaces } from "../../../generated/auth-service-client";
import { workspaceQueryKey } from "./workspaceQueryKey";

export function useWorkspacesQuery(enabled = true) {
  return useQuery({
    queryKey: workspaceQueryKey,
    queryFn: listWorkspaces,
    enabled,
  });
}
