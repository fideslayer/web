import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import type { Flow, Validation, Run, Schedule } from "../api";
import { loadEnvironmentPrompts } from "../components/RunSetupPage/environmentPreferences";
import type { EnvironmentPromptDraft } from "../components/RunSetupPage/runEnvironment";
import type { SystemCreateDraft } from "../components/SettingsPage/SystemCreateModal";
import { createUserSystem, readUserSystems, writeUserSystems } from "../components/SettingsPage/systemPreferences";
import type { UserSystemRecord } from "../components/SettingsPage/systemPreferences";
import { useThemeMode } from "../theme";
import { APP_PATHS } from "./paths";

type AppState = {
  createSystem: (draft: SystemCreateDraft) => Promise<string>;
  error: string | null;
  flows: Flow[];
  validations: Validation[];
  refresh: () => Promise<void>;
  runs: Run[];
  schedules: Schedule[];
  selectRun: (runId: string) => void;
  selectedSystemId: string | null;
  selectedFlowForRun: (runId: string) => Flow | null;
  setSelectedSystemId: (systemId: string | null) => void;
  showArchivedRuns: boolean;
  startRun: (flowId: string) => Promise<void>;
  setShowArchivedRuns: (showArchived: boolean) => void;
  systemRecords: UserSystemRecord[];
  systemEnvironments: EnvironmentPromptDraft[];
  setTheme: (theme: "light" | "dark") => void;
  theme: "light" | "dark";
};

const AppStateContext = createContext<AppState | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [flows, setFlows] = useState<Flow[]>([]);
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
      const [f, checks, r, s, environments] = await Promise.all([
        api.listFlows(),
        api.listValidations(),
        api.listRuns(),
        api.listSchedules(),
        loadEnvironmentPrompts(),
      ]);
      setFlows(f);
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

  const value = useMemo<AppState>(() => ({
    createSystem,
    error,
    flows,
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
    flows,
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
  if (!value) throw new Error("useAppState must be used inside AppStateProvider");
  return value;
}
