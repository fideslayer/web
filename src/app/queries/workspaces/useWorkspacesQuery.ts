import { useQuery } from "@tanstack/react-query";
import {
  listWorkspaces,
  UnauthorizedWorkspaceRequestError,
} from "../../../generated/auth-service-client";
import { workspaceQueryKey } from "./workspaceQueryKey";

export function useWorkspacesQuery(enabled = true) {
  return useQuery({
    queryKey: workspaceQueryKey,
    queryFn: listWorkspaces,
    enabled,
    retry: (_, error) => !(error instanceof UnauthorizedWorkspaceRequestError),
  });
}
