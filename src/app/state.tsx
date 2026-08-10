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
import {
  createUserSystem,
  readUserSystems,
  writeUserSystems,
} from "../components/SettingsPage/systemPreferences";
import type { UserSystemRecord } from "../components/SettingsPage/systemPreferences";
import { useThemeMode } from "../theme";
import type { AppState } from "./stateTypes";
import { useWorkspaceTransfer } from "./workspaceTransfer";

const AppStateContext = createContext<AppState | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [selectedSystemId, setSelectedSystemId] = useState<string | null>(null);
  const [systemRecords, setSystemRecords] = useState<UserSystemRecord[]>([]);
  const [systemEnvironments, setSystemEnvironments] = useState<
    EnvironmentPromptDraft[]
  >([]);
  const { theme, setTheme } = useThemeMode();

  const loadSystems = useCallback(async () => {
    const environments = await loadEnvironmentPrompts();
    setSystemEnvironments(environments);
    setSystemRecords(readUserSystems(environments));
  }, []);

  useEffect(() => {
    void loadSystems();
  }, [loadSystems]);

  const createSystem = useCallback(
    async (draft: SystemCreateDraft) => {
      const systemName = draft.systemName.trim();
      const saved = writeUserSystems(
        createUserSystem(systemRecords, systemName),
      );
      setSystemRecords(saved);
      setSelectedSystemId(systemName);
      return systemName;
    },
    [systemRecords],
  );

  const { exportWorkspace, importWorkspace } = useWorkspaceTransfer({
    onImportedEnvironments: (environments) => {
      setSystemEnvironments(environments);
      setSystemRecords(readUserSystems(environments));
    },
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
