import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import { loadEnvironmentPrompts } from "../components/RunSetupPage/environmentPreferences";
import type { EnvironmentPromptDraft } from "../components/RunSetupPage/runEnvironment";
import {
  createPersistedSystem,
  type SystemCreateDraft,
} from "./systemCreation";
import { useWorkspaceContext } from "../auth/workspace-context";
import { useThemeMode } from "../theme";
import { useSystemsQuery } from "./queries/workspaceData";
import type { AppState } from "./stateTypes";
import { useWorkspaceTransfer } from "./workspaceTransfer";

const AppStateContext = createContext<AppState | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const { selectedWorkspaceId } = useWorkspaceContext();
  const systemsQuery = useSystemsQuery();
  const systemRecords = systemsQuery.data ?? [];
  const [selectedSystemId, setSelectedSystemId] = useState<string | null>(null);
  const [systemEnvironments, setSystemEnvironments] = useState<
    EnvironmentPromptDraft[]
  >([]);
  const { theme, setTheme } = useThemeMode();

  const loadEnvironments = useCallback(async () => {
    setSystemEnvironments(await loadEnvironmentPrompts());
  }, []);

  useEffect(() => {
    void loadEnvironments();
  }, [loadEnvironments]);

  const createSystem = useCallback(
    async (draft: SystemCreateDraft) => {
      if (!selectedWorkspaceId) {
        throw new Error("Your session does not include a workspace claim.");
      }
      const system = await createPersistedSystem(draft, selectedWorkspaceId);
      await systemsQuery.refetch();
      setSelectedSystemId(system.id);
      return system.id;
    },
    [selectedWorkspaceId, systemsQuery],
  );

  const { exportWorkspace, importWorkspace } = useWorkspaceTransfer({
    createSystem,
    onImportedEnvironments: setSystemEnvironments,
    systemEnvironments,
    systemRecords,
  });

  const value = useMemo<AppState>(
    () => ({
      createSystem,
      exportWorkspace,
      importWorkspace,
      selectedSystemId,
      setSelectedSystemId,
      setTheme,
      systemEnvironments,
      systemRecords,
      theme,
    }),
    [
      createSystem,
      exportWorkspace,
      importWorkspace,
      selectedSystemId,
      setTheme,
      systemEnvironments,
      systemRecords,
      theme,
    ],
  );

  return (
    <AppStateContext.Provider value={value}>
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const value = useContext(AppStateContext);
  if (!value) {
    throw new Error("useAppState must be used inside AppStateProvider");
  }
  return value;
}
