import { useNavigate, useParams } from "react-router-dom";
import { RunDetail } from "../../../components/RunDetail";
import { APP_PATHS } from "../../paths";
import { useFlowsQuery, useRunsQuery } from "../../queries/flowsAndRuns";

export function RunDetailPage() {
  const navigate = useNavigate();
  const { runId, systemId } = useParams();
  const flowsQuery = useFlowsQuery();
  const runsQuery = useRunsQuery();

  if (!runId) return null;

  const run = runsQuery.data?.find((candidate) => candidate.id === runId);
  const flow =
    flowsQuery.data?.find((candidate) => candidate.id === run?.flow_id) ?? null;
  const refreshRun = () => {
    void Promise.all([flowsQuery.refetch(), runsQuery.refetch()]);
  };

  return (
    <RunDetail
      flow={flow}
      runId={runId}
      onChanged={refreshRun}
      onDeleted={() =>
        navigate(systemId ? APP_PATHS.systemRuns(systemId) : APP_PATHS.home)
      }
    />
  );
}
