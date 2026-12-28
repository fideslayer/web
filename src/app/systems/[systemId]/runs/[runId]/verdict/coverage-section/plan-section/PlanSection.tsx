import { useRunQuery } from "../../../../../../../queries/runDetails";
import { ProposalList } from "../proposal-list/ProposalList";
import {
  CoverageErrorState,
  CoverageLoadingState,
} from "../error-state/CoverageStates";

/**
 * The saved plan of the run, read from the run itself. Shown while the run has data, even when a later read failed.
 * @param props
 * @param props.runId the run whose plan is shown
 * @param props.waiting the gate is pending, so the run is read again until it starts
 */
export function PlanSection({
  runId,
  waiting,
}: {
  runId: string;
  waiting: boolean;
}) {
  const run = useRunQuery(runId, { waiting });
  if (run.data) return <ProposalList plan={run.data.plan} runId={runId} />;
  if (run.isError) {
    return (
      <CoverageErrorState
        inline
        key={run.errorUpdatedAt}
        operation="run plan read"
        error={run.error}
        onRetry={() => void run.refetch()}
      />
    );
  }
  return <CoverageLoadingState inline />;
}
