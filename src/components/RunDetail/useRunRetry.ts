import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Run } from "../../api";
import { useStartRunMutation } from "../../app/queries/flowsAndRuns";
import { APP_PATHS } from "../../app/paths";

export function useRunRetry(onChanged: () => void) {
  const [retryError, setRetryError] = useState<string | null>(null);
  const [retrying, setRetrying] = useState(false);
  const navigate = useNavigate();
  const startRun = useStartRunMutation();

  async function retryRun(run: Run) {
    try {
      setRetrying(true);
      setRetryError(null);
      const nextRun = await startRun.mutateAsync({
        environmentKey: run.environment_key,
        flowId: run.flow_id,
      });
      await onChanged();
      navigate(APP_PATHS.run(nextRun.id));
    } catch (e) {
      setRetryError(String(e));
    } finally {
      setRetrying(false);
    }
  }

  return { retryError, retrying, retryRun };
}
