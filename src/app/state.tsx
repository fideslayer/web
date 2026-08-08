import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import type { Flow, Validation, Run, Schedule, WorkspaceReport } from "../api";
import type { EnvironmentPromptDraft } from "../components/RunSetupPage/runEnvironment";
import type { SystemCreateDraft } from "../components/SettingsPage/SystemCreateModal";
import {
  createUserSystem,
  writeUserSystems,
} from "../components/SettingsPage/systemPreferences";
import type { UserSystemRecord } from "../components/SettingsPage/systemPreferences";
import { useWorkspaceTransfer } from "./workspaceTransfer";
import { useThemeMode } from "../theme";
import type { AppState } from "./stateTypes";
import { createPersistedSystem } from "./systemCreation";
import { useAppRefresh } from "./useAppRefresh";
import { useAppRunActions } from "./useAppRunActions";

const AppStateContext = createContext<AppState | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [flows, setFlows] = useState<Flow[]>([]);
  const [reports, setReports] = useState<WorkspaceReport[]>([]);
  const [validations, setValidations] = useState<Validation[]>([]);
  const [runs, setRuns] = useState<Run[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [selectedSystemId, setSelectedSystemId] = useState<string | null>(null);
  const [showArchivedRuns, setShowArchivedRuns] = useState(false);
  const [systemRecords, setSystemRecords] = useState<UserSystemRecord[]>([]);
  const [systemEnvironments, setSystemEnvironments] = useState<
    EnvironmentPromptDraft[]
  >([]);
  const [error, setError] = useState<string | null>(null);
  const { theme, setTheme } = useThemeMode();
  const navigate = useNavigate();

  const refresh = useAppRefresh(
    setFlows,
    setReports,
    setValidations,
    setRuns,
    setSchedules,
    setSystemEnvironments,
    setSystemRecords,
    setError,
  );

  const { selectRun, startRun, selectedFlowForRun } = useAppRunActions(
    flows,
    navigate,
    refresh,
    runs,
  );

  const createSystem = useCallback(
    async (draft: SystemCreateDraft) => {
      const systemName = draft.systemName.trim();
      await createPersistedSystem(systemName);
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
    flows,
    refresh,
    systemEnvironments,
    systemRecords,
  });

  const value = useMemo<AppState>(
    () => ({
      createSystem,
      exportWorkspace,
      importWorkspace,
      error,
      flows,
      reports,
      validations,
      refresh,
      runs,
      schedules,
      selectRun,
      selectedSystemId,
      selectedFlowForRun,
      setSelectedSystemId,
      showArchivedRuns,
      startRun,
      setShowArchivedRuns,
      systemRecords,
      systemEnvironments,
      setTheme,
      theme,
    }),
    [
      createSystem,
      error,
      exportWorkspace,
      flows,
      importWorkspace,
      reports,
      validations,
      refresh,
      runs,
      schedules,
      selectRun,
      selectedSystemId,
      selectedFlowForRun,
      showArchivedRuns,
      startRun,
      systemRecords,
      systemEnvironments,
      setTheme,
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
  if (!value)
    throw new Error("useAppState must be used inside AppStateProvider");
  return value;
}
