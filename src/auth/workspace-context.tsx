import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { listWorkspaces } from "../generated/auth-service-client";
import type { components } from "../generated/auth-service";

type Workspace = components["schemas"]["Workspace"];

type WorkspaceContextValue = {
  addWorkspace: (workspace: Workspace) => void;
  isLoading: boolean;
  removeWorkspace: (workspaceId: string) => void;
  selectedWorkspaceId: string | null;
  setSelectedWorkspaceId: (workspaceId: string) => void;
  updateWorkspace: (workspace: Workspace) => void;
  workspaceIds: string[];
  workspaces: Workspace[];
};

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

type WorkspaceContextProviderProps = {
  children: ReactNode;
  fallbackWorkspaceIds?: string[];
  getAccessToken?: () => Promise<string>;
  fallbackWorkspaces?: Workspace[];
};

export function WorkspaceContextProvider({
  children,
  fallbackWorkspaceIds,
  getAccessToken,
  fallbackWorkspaces: providedFallbackWorkspaces,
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
        updated_at: "",
      })) ??
      null,
    [fallbackWorkspaceIds, providedFallbackWorkspaces],
  );
  const [workspaces, setWorkspaces] = useState<Workspace[]>(
    fallbackWorkspaces ?? [],
  );
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState<string | null>(
    fallbackWorkspaces?.[0]?.id ?? null,
  );
  const [isLoading, setIsLoading] = useState(!fallbackWorkspaces);

  useEffect(() => {
    if (fallbackWorkspaces) return;
    let active = true;

    const workspaceRequest = getAccessToken
      ? getAccessToken().then(listWorkspaces)
      : listWorkspaces();

    void workspaceRequest
      .then((nextWorkspaces) => {
        if (!active) return;
        setWorkspaces(nextWorkspaces);
        setSelectedWorkspaceId((current) =>
          current && nextWorkspaces.some(({ id }) => id === current)
            ? current
            : (nextWorkspaces[0]?.id ?? null),
        );
      })
      .catch(() => {
        if (active) {
          setWorkspaces([]);
          setSelectedWorkspaceId(null);
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fallbackWorkspaces, getAccessToken]);

  const workspaceIds = useMemo(
    () => workspaces.map(({ id }) => id),
    [workspaces],
  );

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      addWorkspace: (workspace) => {
        setWorkspaces((current) => [...current, workspace]);
        setSelectedWorkspaceId(workspace.id);
      },
      isLoading,
      removeWorkspace: (workspaceId) => {
        setWorkspaces((current) => {
          const next = current.filter(
            (workspace) => workspace.id !== workspaceId,
          );
          setSelectedWorkspaceId((selected) =>
            selected === workspaceId ? (next[0]?.id ?? null) : selected,
          );
          return next;
        });
      },
      selectedWorkspaceId,
      setSelectedWorkspaceId: (workspaceId) => {
        if (workspaceIds.includes(workspaceId)) {
          setSelectedWorkspaceId(workspaceId);
        }
      },
      updateWorkspace: (workspace) => {
        setWorkspaces((current) =>
          current.map((item) => (item.id === workspace.id ? workspace : item)),
        );
      },
      workspaceIds,
      workspaces,
    }),
    [isLoading, selectedWorkspaceId, workspaceIds, workspaces],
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
