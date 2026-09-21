import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ChangeCoverageBoard } from "../../../../components/ChangeCoverageBoard";
import { useWorkspaceContext } from "../../../../auth/workspace-context";
import { useTranslation } from "../../../../i18n";
import { newSystemFlowPath } from "../../../flow-navigation";
import { workspaceIdForRoute } from "../../../route-workspace";
import {
  useFlowsQuery,
  useRunsQuery,
  useStartRunMutation,
} from "../../../queries/flowsAndRuns";
import {
  systemFlowPath,
  systemRunDetailPath,
  systemRunHistoryPath,
  systemNewRunPath,
} from "./runNavigation";
import { SystemRunFlowCreationAction } from "./SystemRunFlowCreationAction";
import {
  systemRunsResourceState,
  unavailableSystemRunsResources,
} from "./system-runs-resource-state";
import { SystemRunsResourceState } from "./SystemRunsResourceState";

export function SystemRunsPage() {
  const {
    systemId = "",
    workspaceId: routeWorkspaceId,
    workspaceName,
  } = useParams<Record<string, string>>() ?? {};
  const decodedSystemId = decodeURIComponent(systemId);
  const router = useRouter();
  const { t } = useTranslation();
  const { selectedWorkspaceId, workspaces } = useWorkspaceContext();
  const flowsQuery = useFlowsQuery();
  const runsQuery = useRunsQuery();
  const startRunMutation = useStartRunMutation();
  const flows = (flowsQuery.data ?? []).filter(
    (flow) => flow.system_id === decodedSystemId,
  );
  const flowIds = new Set(flows.map((flow) => flow.id));
  const runs = (runsQuery.data ?? []).filter((run) => flowIds.has(run.flow_id));
  const resourceState = systemRunsResourceState({
    flows: flowsQuery,
    runs: runsQuery,
  });
  const unavailableResources = unavailableSystemRunsResources({
    flows: flowsQuery,
    runs: runsQuery,
  });
  // screenshot-policy: nonvisual-navigation-rewire
  const workspaceId =
    routeWorkspaceId ??
    workspaceIdForRoute({
      selectedWorkspaceId,
      workspaceName,
      workspaces,
    });
  const newFlowPath = newSystemFlowPath(
    workspaceName,
    workspaceId,
    decodedSystemId,
  );
  const historyPath = systemRunHistoryPath(
    workspaceName,
    decodedSystemId,
    routeWorkspaceId,
  );
  const newRunPath = systemNewRunPath(
    workspaceName,
    decodedSystemId,
    routeWorkspaceId,
  );

  return (
    <section className="system-home" aria-labelledby="system-runs-title">
      <div className="page-header">
        <p className="eyebrow">{t("ui.system.runsEyebrow")}</p>
        <h2 id="system-runs-title">{t("ui.system.runsTitle")}</h2>
        <p className="muted">{t("ui.system.runsDescription")}</p>
        <Link className="new-flow-link" href={historyPath}>
          {t("ui.system.runHistory")}
        </Link>
        <Link className="new-flow-link" href={newRunPath}>
          {t("ui.flow.configureRun")}
        </Link>
      </div>
      {resourceState !== "ready" ? (
        <SystemRunsResourceState
          isRetrying={flowsQuery.isFetching || runsQuery.isFetching}
          onRetry={() => {
            void Promise.all(
              unavailableResources.map((resource) =>
                resource === "flows"
                  ? flowsQuery.refetch()
                  : runsQuery.refetch(),
              ),
            );
          }}
          state={resourceState}
          unavailableResources={unavailableResources}
        />
      ) : (
        <ChangeCoverageBoard
          flows={flows}
          flowPath={(flowId) =>
            systemFlowPath(
              workspaceName,
              flowId,
              routeWorkspaceId,
              decodedSystemId,
            )
          }
          runs={runs}
          emptyAction={
            <SystemRunFlowCreationAction newFlowPath={newFlowPath} />
          }
          onOpenRun={(runId) => {
            void router.push(
              systemRunDetailPath(
                workspaceName,
                decodedSystemId,
                runId,
                undefined,
                routeWorkspaceId,
              ),
            );
          }}
          onStartRun={async (flowId) => {
            const run = await startRunMutation.mutateAsync({ flowId });
            void router.push(
              systemRunDetailPath(
                workspaceName,
                decodedSystemId,
                run.id,
                undefined,
                routeWorkspaceId,
              ),
            );
          }}
        />
      )}
    </section>
  );
}
