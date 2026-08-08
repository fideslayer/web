import { useCallback, useEffect, useRef } from "react";
import type { Dispatch, SetStateAction } from "react";
import { api } from "../api";
import type { Flow, Run, Schedule, Validation, WorkspaceReport } from "../api";
import { loadEnvironmentPrompts } from "../components/RunSetupPage/environmentPreferences";
import type { EnvironmentPromptDraft } from "../components/RunSetupPage/runEnvironment";
import { readUserSystems } from "../components/SettingsPage/systemPreferences";
import type { UserSystemRecord } from "../components/SettingsPage/systemPreferences";
import { DEFAULT_WORKSPACE_ID } from "../workspaceReports";

export function useAppRefresh(
  setFlows: Dispatch<SetStateAction<Flow[]>>,
  setReports: Dispatch<SetStateAction<WorkspaceReport[]>>,
  setValidations: Dispatch<SetStateAction<Validation[]>>,
  setRuns: Dispatch<SetStateAction<Run[]>>,
  setSchedules: Dispatch<SetStateAction<Schedule[]>>,
  setSystemEnvironments: Dispatch<SetStateAction<EnvironmentPromptDraft[]>>,
  setSystemRecords: Dispatch<SetStateAction<UserSystemRecord[]>>,
  setError: Dispatch<SetStateAction<string | null>>,
) {
  const pollingStoppedRef = useRef(false);
  const refresh = useCallback(async () => {
    pollingStoppedRef.current = false;
    try {
      const [flows, reports, validations, runs, schedules, environments] =
        await Promise.all([
          api.listFlows(),
          api.listWorkspaceReports(DEFAULT_WORKSPACE_ID),
          api.listValidations(),
          api.listRuns(),
          api.listSchedules(),
          loadEnvironmentPrompts(),
        ]);
      setFlows(flows);
      setReports(reports);
      setValidations(validations);
      setRuns(runs);
      setSchedules(schedules);
      setSystemEnvironments(environments);
      setSystemRecords(readUserSystems(environments));
      setError(null);
    } catch (error) {
      setError(String(error));
      pollingStoppedRef.current = true;
    }
  }, [
    setError,
    setFlows,
    setReports,
    setRuns,
    setSchedules,
    setSystemEnvironments,
    setSystemRecords,
    setValidations,
  ]);
  useEffect(() => {
    void refresh();
    const timer = setInterval(() => {
      if (!pollingStoppedRef.current) void refresh();
    }, 2000);
    return () => clearInterval(timer);
  }, [refresh]);
  return refresh;
}
