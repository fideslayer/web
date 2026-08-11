import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

const workspaceClaim = "https://fideslayer.com/workspace_ids";

type WorkspaceContextValue = {
  isLoading: boolean;
  selectedWorkspaceId: string | null;
  setSelectedWorkspaceId: (workspaceId: string) => void;
  workspaceIds: string[];
};

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

type WorkspaceContextProviderProps = {
  children: ReactNode;
  fallbackWorkspaceIds?: string[];
  getAccessToken?: () => Promise<string>;
};

export function WorkspaceContextProvider({
  children,
  fallbackWorkspaceIds = [],
  getAccessToken,
}: WorkspaceContextProviderProps) {
  const [workspaceIds, setWorkspaceIds] = useState(fallbackWorkspaceIds);
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState<string | null>(
    fallbackWorkspaceIds[0] ?? null,
  );
  const [isLoading, setIsLoading] = useState(Boolean(getAccessToken));

  useEffect(() => {
    if (!getAccessToken) return;
    let active = true;
    void getAccessToken()
      .then((token) => {
        if (!active) return;
        const ids = workspaceIdsFromAccessToken(token);
        setWorkspaceIds(ids);
        setSelectedWorkspaceId((current) =>
          current && ids.includes(current) ? current : (ids[0] ?? null),
        );
      })
      .catch(() => {
        if (active) {
          setWorkspaceIds([]);
          setSelectedWorkspaceId(null);
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [getAccessToken]);

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      isLoading,
      selectedWorkspaceId,
      setSelectedWorkspaceId: (workspaceId) => {
        if (workspaceIds.includes(workspaceId))
          setSelectedWorkspaceId(workspaceId);
      },
      workspaceIds,
    }),
    [isLoading, selectedWorkspaceId, workspaceIds],
  );

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspaceContext() {
  const value = useContext(WorkspaceContext);
  if (!value)
    throw new Error(
      "useWorkspaceContext must be used inside WorkspaceContextProvider",
    );
  return value;
}

function workspaceIdsFromAccessToken(token: string) {
  try {
    const payload = token.split(".")[1];
    if (!payload) return [];
    const decoded = JSON.parse(base64UrlDecode(payload)) as Record<
      string,
      unknown
    >;
    const workspaces = decoded[workspaceClaim];
    if (!Array.isArray(workspaces)) return [];
    return [
      ...new Set(
        workspaces.filter(
          (value): value is string =>
            typeof value === "string" && value.trim().length > 0,
        ),
      ),
    ];
  } catch {
    return [];
  }
}

function base64UrlDecode(value: string) {
  const normalized = value.replaceAll("-", "+").replaceAll("_", "/");
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
  return decodeURIComponent(
    globalThis
      .atob(padded)
      .split("")
      .map(
        (character) =>
          `%${character.charCodeAt(0).toString(16).padStart(2, "0")}`,
      )
      .join(""),
  );
}
