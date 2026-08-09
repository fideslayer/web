// prettier-ignore
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import type { Flow, Validation, Run, Schedule, WorkspaceReport } from "../api";
import { loadEnvironmentPrompts } from "../components/RunSetupPage/environmentPreferences";
import type { EnvironmentPromptDraft } from "../components/RunSetupPage/runEnvironment";
import type { SystemCreateDraft } from "../components/SettingsPage/SystemCreateModal";
// prettier-ignore
import { createUserSystem, readUserSystems, writeUserSystems } from "../components/SettingsPage/systemPreferences";
import type { UserSystemRecord } from "../components/SettingsPage/systemPreferences";
import { useWorkspaceTransfer } from "./workspaceTransfer";
import { useThemeMode } from "../theme";
import { APP_PATHS } from "./paths";
import type { AppState } from "./stateTypes";
import { DEFAULT_WORKSPACE_ID } from "../workspaceReports";

const AppStateContext = createContext<AppState | null>(null);

// prettier-ignore
export function AppStateProvider({ children }: { children: ReactNode }) {
  const [flows, setFlows] = useState<Flow[]>([]);
  const [reports, setReports] = useState<WorkspaceReport[]>([]);
  const [validations, setValidations] = useState<Validation[]>([]);
  const [runs, setRuns] = useState<Run[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [selectedSystemId, setSelectedSystemId] = useState<string | null>(null);
  const [showArchivedRuns, setShowArchivedRuns] = useState(false);
  const [systemRecords, setSystemRecords] = useState<UserSystemRecord[]>([]);
  const [systemEnvironments, setSystemEnvironments] = useState<EnvironmentPromptDraft[]>([]);
  const [error, setError] = useState<string | null>(null); const pollingStoppedRef = useRef(false);
  const { theme, setTheme } = useThemeMode();
  const navigate = useNavigate();
  const refresh = useCallback(async () => {
    pollingStoppedRef.current = false;
    try {
      const [f, workspaceReports, checks, r, s, environments] = await Promise.all([
        api.listFlows(),
        api.listWorkspaceReports(DEFAULT_WORKSPACE_ID),
        api.listValidations(),
        api.listRuns(),
        api.listSchedules(),
        loadEnvironmentPrompts(),
      ]);
      setFlows(f);
      setReports(workspaceReports);
      setValidations(checks);
      setRuns(r);
      setSchedules(s);
      setSystemEnvironments(environments);
      setSystemRecords(readUserSystems(environments));
      setError(null);
    } catch (error_) {
      setError(String(error_)); pollingStoppedRef.current = true;
    }
  }, []);
  useEffect(() => {
    void refresh();
    if (import.meta.env.VITE_SCREENSHOT_MODE === "true") return;
    const timer = setInterval(() => {
      if (!pollingStoppedRef.current) void refresh();
    }, 2000);
    return () => {
      clearInterval(timer);
    };
  }, [refresh]);
  const selectRun = useCallback((runId: string) => {
    void navigate(APP_PATHS.run(runId));
  }, [navigate]);

  const startRun = useCallback(async (flowId: string) => {
    const run = await api.startRun(flowId);
    void navigate(APP_PATHS.run(run.id));
    await refresh();
  }, [navigate, refresh]);

  const selectedFlowForRun = useCallback((runId: string) => {
    const run = runs.find((candidate) => candidate.id === runId);
    return flows.find((flow) => flow.id === run?.flow_id) ?? null;
  }, [flows, runs]);

  const createSystem = useCallback(async (draft: SystemCreateDraft) => {
    const systemName = draft.systemName.trim();
    const saved = writeUserSystems(createUserSystem(systemRecords, systemName));
    setSystemRecords(saved);
    setSelectedSystemId(systemName);
    return systemName;
  }, [systemRecords]);

  const { exportWorkspace, importWorkspace } = useWorkspaceTransfer({
    flows,
    refresh,
    systemEnvironments,
    systemRecords,
  });

  const value = useMemo<AppState>(() => ({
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
  }), [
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
  ]);

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const value = useContext(AppStateContext);
  if (!value)
    throw new Error("useAppState must be used inside AppStateProvider");
  return value;
}
