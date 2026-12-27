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
import {
  setActiveRegistryWorkspace,
  setRegistryWorkspaceListState,
} from "../registry/registry-access";
import type { WorkspaceListState } from "../registry/registry-access";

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

  // The list retries until it loads, so a failing list reports "loading" and registry calls wait only up to their own limit.
  // A refused list is final: the user must sign in again, so calls fail at once instead of waiting.
  const workspaceListState: WorkspaceListState =
    workspacesQuery.error instanceof UnauthorizedWorkspaceRequestError
      ? "unauthorized"
      : // A loaded list is ready only after its selection, so waiting calls never wake without a workspace.
        fallbackWorkspaces ||
          (workspacesQuery.isSuccess &&
            (selectedWorkspaceId || workspaceIds.length === 0))
        ? "ready"
        : "loading";
  useLayoutEffect(() => {
    setRegistryWorkspaceListState(workspaceListState);
  }, [workspaceListState]);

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
