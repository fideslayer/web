import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import type { Flow, ReleaseCheck, Run, Schedule } from "../api";
import { useThemeMode } from "../theme";
import { APP_PATHS } from "./paths";

type AppState = {
  error: string | null;
  flows: Flow[];
  releaseChecks: ReleaseCheck[];
  refresh: () => Promise<void>;
  runs: Run[];
  schedules: Schedule[];
  selectRun: (runId: string) => void;
  selectedFlowForRun: (runId: string) => Flow | null;
  showArchivedRuns: boolean;
  startRun: (flowId: string) => Promise<void>;
  setShowArchivedRuns: (showArchived: boolean) => void;
  setTheme: (theme: "light" | "dark") => void;
  theme: "light" | "dark";
};

const AppStateContext = createContext<AppState | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [flows, setFlows] = useState<Flow[]>([]);
  const [releaseChecks, setReleaseChecks] = useState<ReleaseCheck[]>([]);
  const [runs, setRuns] = useState<Run[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [showArchivedRuns, setShowArchivedRuns] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { theme, setTheme } = useThemeMode();
  const navigate = useNavigate();

  const refresh = useCallback(async () => {
    try {
      const [f, checks, r, s] = await Promise.all([
        api.listFlows(),
        api.listReleaseChecks(),
        api.listRuns(),
        api.listSchedules(),
      ]);
      setFlows(f);
      setReleaseChecks(checks);
      setRuns(r);
      setSchedules(s);
      setError(null);
    } catch (error_) {
      setError(String(error_));
    }
  }, []);

  useEffect(() => {
    void refresh();
    const timer = setInterval(() => {
      void refresh();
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

  const value = useMemo<AppState>(() => ({
    error,
    flows,
    releaseChecks,
    refresh,
    runs,
    schedules,
    selectRun,
    selectedFlowForRun,
    showArchivedRuns,
    startRun,
    setShowArchivedRuns,
    setTheme,
    theme,
  }), [
    error,
    flows,
    releaseChecks,
    refresh,
    runs,
    schedules,
    selectRun,
    selectedFlowForRun,
    showArchivedRuns,
    startRun,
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
