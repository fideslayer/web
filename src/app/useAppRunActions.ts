import { useCallback } from "react";
import type { NavigateFunction } from "react-router-dom";
import { api } from "../api";
import type { Flow, Run } from "../api";
import { APP_PATHS } from "./paths";

export function useAppRunActions(
  flows: Flow[],
  navigate: NavigateFunction,
  refresh: () => Promise<void>,
  runs: Run[],
) {
  const selectRun = useCallback(
    (runId: string) => {
      void navigate(APP_PATHS.run(runId));
    },
    [navigate],
  );
  const startRun = useCallback(
    async (flowId: string) => {
      const run = await api.startRun(flowId);
      void navigate(APP_PATHS.run(run.id));
      await refresh();
    },
    [navigate, refresh],
  );
  const selectedFlowForRun = useCallback(
    (runId: string) => {
      const run = runs.find((candidate) => candidate.id === runId);
      return flows.find((flow) => flow.id === run?.flow_id) ?? null;
    },
    [flows, runs],
  );
  return { selectRun, startRun, selectedFlowForRun };
}
