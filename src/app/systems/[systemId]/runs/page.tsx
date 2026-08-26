import { Link, useNavigate, useParams } from "react-router-dom";
import { ChangeCoverageBoard } from "../../../../components/ChangeCoverageBoard";
import { useTranslation } from "../../../../i18n";
import { APP_PATHS } from "../../../paths";
import {
  useFlowsQuery,
  useRunsQuery,
  useStartRunMutation,
} from "../../../queries/flowsAndRuns";
import { systemRunDetailPath } from "./runNavigation";

export function SystemRunsPage() {
  const { systemId = "", workspaceName } = useParams();
  const decodedSystemId = decodeURIComponent(systemId);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const flowsQuery = useFlowsQuery();
  const runsQuery = useRunsQuery();
  const startRunMutation = useStartRunMutation();
  const flows = (flowsQuery.data ?? []).filter(
    (flow) => flow.system_id === decodedSystemId,
  );
  const flowIds = new Set(flows.map((flow) => flow.id));
  const runs = (runsQuery.data ?? []).filter((run) => flowIds.has(run.flow_id));
  const historyPath = workspaceName
    ? APP_PATHS.workspaceSystemRunHistory(workspaceName, decodedSystemId)
    : APP_PATHS.systemRunHistory(decodedSystemId);

  return (
    <section className="system-home" aria-labelledby="system-runs-title">
      <div className="page-header">
        <p className="eyebrow">{t("ui.system.runsEyebrow")}</p>
        <h2 id="system-runs-title">{t("ui.system.runsTitle")}</h2>
        <p className="muted">{t("ui.system.runsDescription")}</p>
        <Link className="new-flow-link" to={historyPath}>
          {t("ui.system.runHistory")}
        </Link>
      </div>
      <ChangeCoverageBoard
        flows={flows}
        runs={runs}
        onOpenRun={(runId) =>
          navigate(systemRunDetailPath(workspaceName, decodedSystemId, runId))
        }
        onStartRun={async (flowId) => {
          const run = await startRunMutation.mutateAsync({ flowId });
          navigate(APP_PATHS.systemRun(decodedSystemId, run.id));
        }}
      />
    </section>
  );
}
