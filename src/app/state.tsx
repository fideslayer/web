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
import type { SystemCreateDraft } from "../components/SettingsPage/SystemCreateModal";
import { registryClient } from "../generated/registry-client";
import type { SystemRecord } from "../systems";
import { defaultSystemAccessPolicy } from "../systemAccessTypes";
import { useThemeMode } from "../theme";
import { useSystemsQuery } from "./queries/workspaceData";
import type { AppState } from "./stateTypes";
import { useWorkspaceTransfer } from "./workspaceTransfer";

const AppStateContext = createContext<AppState | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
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
      const systemName = draft.systemName.trim();
      const { response } = await registryClient.POST("/api/v1/systems", {
        body: {
          name: systemName,
          workspace_id: defaultSystemAccessPolicy.workspace_id,
        },
      });
      if (!response.ok) {
        throw new Error(
          `Registry returned HTTP ${String(response.status)} while creating the System.`,
        );
      }
      const system = (await response.json()) as SystemRecord;
      if (!system.id || !system.name) {
        throw new Error("Registry returned an invalid persisted System.");
      }
      await systemsQuery.refetch();
      setSelectedSystemId(system.id);
      return system.id;
    },
    [systemsQuery],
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
