// prettier-ignore
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import type { WorkspaceReport } from "../api";
import { loadEnvironmentPrompts } from "../components/RunSetupPage/environmentPreferences";
import type { EnvironmentPromptDraft } from "../components/RunSetupPage/runEnvironment";
import type { SystemCreateDraft } from "../components/SettingsPage/SystemCreateModal";
import { registryClient } from "../generated/registry-client";
import type { SystemRecord } from "../systems";
import { defaultSystemAccessPolicy } from "../systemAccessTypes";
import { useThemeMode } from "../theme";
import {
  useFlowsQuery,
  useRunsQuery,
  useStartRunMutation,
} from "./queries/flowsAndRuns";
import {
  useSchedulesQuery,
  useSystemsQuery,
  useValidationsQuery,
} from "./queries/workspaceData";
import { useWorkspaceTransfer } from "./workspaceTransfer";
import { APP_PATHS } from "./paths";
import type { AppState } from "./stateTypes";

const AppStateContext = createContext<AppState | null>(null);
// prettier-ignore
export function AppStateProvider({ children }: { children: ReactNode }) {
  const flowsQuery = useFlowsQuery();
  const runsQuery = useRunsQuery();
  const startRunMutation = useStartRunMutation();
  const validationsQuery = useValidationsQuery();
  const schedulesQuery = useSchedulesQuery();
  const systemsQuery = useSystemsQuery();
  const flows = flowsQuery.data ?? [];
  const runs = runsQuery.data ?? [];
  const validations = validationsQuery.data ?? [];
  const schedules = schedulesQuery.data ?? [];
  const systemRecords = systemsQuery.data ?? [];
  const [reports, setReports] = useState<WorkspaceReport[]>([]);
  const [selectedSystemId, setSelectedSystemId] = useState<string | null>(null);
  const [showArchivedRuns, setShowArchivedRuns] = useState(false);
  const [systemEnvironments, setSystemEnvironments] = useState<EnvironmentPromptDraft[]>([]);
  const [error, setError] = useState<string | null>(null); const pollingStoppedRef = useRef(false);
  const { theme, setTheme } = useThemeMode();
  const navigate = useNavigate();
  const refresh = useCallback(async () => {
    pollingStoppedRef.current = false;
    try {
      const [, , , , environments] = await Promise.all([
        flowsQuery.refetch(),
        validationsQuery.refetch(),
        runsQuery.refetch(),
        schedulesQuery.refetch(),
        loadEnvironmentPrompts(),
        systemsQuery.refetch(),
      ]);
      setSystemEnvironments(environments);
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
    const run = await startRunMutation.mutateAsync({ flowId });
    void navigate(APP_PATHS.run(run.id));
  }, [navigate, startRunMutation]);
  const selectedFlowForRun = useCallback((runId: string) => {
    const run = runs.find((candidate) => candidate.id === runId);
    return flows.find((flow) => flow.id === run?.flow_id) ?? null;
  }, [flows, runs]);
  const createSystem = useCallback(async (draft: SystemCreateDraft) => {
    const systemName = draft.systemName.trim();
    const { response } = await registryClient.POST("/api/v1/systems", {
      body: {
        name: systemName,
        workspace_id: defaultSystemAccessPolicy.workspace_id,
      },
    });
    if (!response.ok) {
      throw new Error(`Registry returned HTTP ${String(response.status)} while creating the System.`);
    }
    const system = await response.json() as SystemRecord;
    if (!system.id || !system.name) {
      throw new Error("Registry returned an invalid persisted System.");
    }
    await systemsQuery.refetch();
    setSelectedSystemId(system.id);
    return system.id;
  }, [systemsQuery]);
  const { exportWorkspace, importWorkspace } = useWorkspaceTransfer({
    createSystem,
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
