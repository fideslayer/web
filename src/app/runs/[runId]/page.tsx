import { Anchor } from "@mantine/core";
import { Link, useNavigate, useParams } from "react-router-dom";
import { RunDetail } from "../../../components/RunDetail";
import { useTranslation } from "../../../i18n";
import { APP_PATHS } from "../../paths";
import { useFlowsQuery, useRunsQuery } from "../../queries/flowsAndRuns";
import { systemRunsPath } from "../../systems/[systemId]/runs/runNavigation";

export function RunDetailPage() {
  const navigate = useNavigate();
  const { runId, systemId, workspaceName } = useParams();
  const { t } = useTranslation();
  const flowsQuery = useFlowsQuery();
  const runsQuery = useRunsQuery();

  if (!runId) return null;

  const run = runsQuery.data?.find((candidate) => candidate.id === runId);
  const flow =
    flowsQuery.data?.find((candidate) => candidate.id === run?.flow_id) ?? null;
  const refreshRun = () => {
    void Promise.all([flowsQuery.refetch(), runsQuery.refetch()]);
  };

  const systemRuns = systemId ? systemRunsPath(workspaceName, systemId) : null;

  return (
    <>
      {systemRuns ? (
        <Anchor component={Link} to={systemRuns} w="fit-content">
          {t("ui.system.backToRuns")}
        </Anchor>
      ) : null}
      <RunDetail
        flow={flow}
        runId={runId}
        onChanged={refreshRun}
        onDeleted={() => navigate(systemRuns ?? APP_PATHS.home)}
      />
    </>
  );
}
