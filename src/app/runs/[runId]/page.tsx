import { useParams } from "react-router-dom";
import { RunDetail } from "../../../components/RunDetail";
import { useFlowsQuery, useRunsQuery } from "../../queries/flowsAndRuns";

export function RunDetailPage() {
  const { runId } = useParams();
  const flowsQuery = useFlowsQuery();
  const runsQuery = useRunsQuery();

  if (!runId) return null;

  const run = runsQuery.data?.find((candidate) => candidate.id === runId);
  const flow =
    flowsQuery.data?.find((candidate) => candidate.id === run?.flow_id) ?? null;
  const refreshRun = () => {
    void Promise.all([flowsQuery.refetch(), runsQuery.refetch()]);
  };

  return <RunDetail flow={flow} runId={runId} onChanged={refreshRun} />;
}
