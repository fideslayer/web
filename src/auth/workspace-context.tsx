import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import { useWorkspacesQuery } from "../app/queries/workspaces/useWorkspacesQuery";
import { UnauthorizedWorkspaceRequestError } from "../generated/auth-service-client";
import type { components } from "../generated/auth-service";
import { setActiveRegistryWorkspace } from "../registry/registry-access";
import { setRegistryWorkspaceUnavailable } from "../registry/registry-workspace-wait";

type Workspace = components["schemas"]["Workspace"];

type WorkspaceContextValue = {
  isLoading: boolean;
  isSuccess: boolean;
  selectedWorkspaceId: string | null;
  setSelectedWorkspaceId: (workspaceId: string) => void;
  workspaceIds: string[];
  workspaces: Workspace[];
};

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

type WorkspaceContextProviderProps = {
  children: ReactNode;
  fallbackWorkspaceIds?: string[];
  getAccessToken?: () => Promise<string>;
  fallbackWorkspaces?: Workspace[];
  onUnauthorized?: () => void;
};

export function WorkspaceContextProvider({
  children,
  fallbackWorkspaceIds,
  fallbackWorkspaces: providedFallbackWorkspaces,
  onUnauthorized,
}: WorkspaceContextProviderProps) {
  const fallbackWorkspaces = useMemo(
    () =>
      providedFallbackWorkspaces ??
      fallbackWorkspaceIds?.map((id) => ({
        archived_at: null,
        created_at: "",
        created_by: "development",
        id,
        name: id,
        registry_url: null,
        updated_at: "",
      })) ??
      null,
    [fallbackWorkspaceIds, providedFallbackWorkspaces],
  );
  const workspacesQuery = useWorkspacesQuery(!fallbackWorkspaces);
  const workspaces = fallbackWorkspaces ?? workspacesQuery.data ?? [];
  const workspaceIds = useMemo(
    () => workspaces.map(({ id }) => id),
    [workspaces],
  );
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState<string | null>(
    fallbackWorkspaces?.[0]?.id ?? null,
  );

  useEffect(() => {
    if (workspacesQuery.error instanceof UnauthorizedWorkspaceRequestError) {
      onUnauthorized?.();
    }
  }, [onUnauthorized, workspacesQuery.error]);

  useEffect(() => {
    setSelectedWorkspaceId((current) =>
      current && workspaceIds.includes(current)
        ? current
        : (workspaceIds[0] ?? null),
    );
  }, [workspaceIds]);

  // The list query retries without end, so one failure already means that no workspace is coming soon.
  const workspacesUnavailable =
    !fallbackWorkspaces &&
    workspaceIds.length === 0 &&
    (workspacesQuery.isSuccess || workspacesQuery.failureCount > 0);
  useLayoutEffect(() => {
    setRegistryWorkspaceUnavailable(workspacesUnavailable);
  }, [workspacesUnavailable]);

  // Layout effect: registry queries start in passive effects, so the workspace must be set first.
  useLayoutEffect(() => {
    setActiveRegistryWorkspace(selectedWorkspaceId);
  }, [selectedWorkspaceId]);

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      isLoading: !fallbackWorkspaces && workspacesQuery.isLoading,
      isSuccess: fallbackWorkspaces !== null || workspacesQuery.isSuccess,
      selectedWorkspaceId,
      setSelectedWorkspaceId: (workspaceId) => {
        if (workspaceIds.includes(workspaceId)) {
          setSelectedWorkspaceId(workspaceId);
        }
      },
      workspaceIds,
      workspaces,
    }),
    [
      fallbackWorkspaces,
      selectedWorkspaceId,
      workspaceIds,
      workspaces,
      workspacesQuery.isLoading,
      workspacesQuery.isSuccess,
    ],
  );

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspaceContext() {
  const value = useContext(WorkspaceContext);
  if (!value) {
    throw new Error(
      "useWorkspaceContext must be used inside WorkspaceContextProvider",
    );
  }
  return value;
}
