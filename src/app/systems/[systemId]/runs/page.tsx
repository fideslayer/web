import { Link, useNavigate, useParams } from "react-router-dom";
import { Alert, Button, Group, Loader, Stack, Text } from "@mantine/core";
import { ChangeCoverageBoard } from "../../../../components/ChangeCoverageBoard";
import { useWorkspaceContext } from "../../../../auth/workspace-context";
import { useTranslation } from "../../../../i18n";
import { APP_PATHS } from "../../../paths";
import { workspaceIdForRoute } from "../../../route-workspace";
import {
  useFlowsQuery,
  useRunsQuery,
  useStartRunMutation,
} from "../../../queries/flowsAndRuns";
import { systemFlowPath, systemRunDetailPath } from "./runNavigation";

export function SystemRunsPage() {
  const { systemId = "", workspaceName } = useParams();
  const decodedSystemId = decodeURIComponent(systemId);
  const navigate = useNavigate();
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
  const isLoading = flowsQuery.isPending || runsQuery.isPending;
  const isError = flowsQuery.isError || runsQuery.isError;
  const workspaceId = workspaceIdForRoute({
    selectedWorkspaceId,
    workspaceName,
    workspaces,
  });
  const newFlowPath = workspaceId
    ? APP_PATHS.newSystemFlow(workspaceId, decodedSystemId)
    : null;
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
      {isLoading ? (
        <Group aria-live="polite" gap="xs">
          <Loader size="sm" />
          <Text c="dimmed">{t("ui.system.runsLoading")}</Text>
        </Group>
      ) : null}
      {isError ? (
        <Alert color="red" role="alert" title={t("ui.system.runsLoadFailed")}>
          <Stack align="flex-start" gap="xs">
            <Text>{t("ui.system.runsLoadFailedDescription")}</Text>
            <Button
              loading={flowsQuery.isFetching || runsQuery.isFetching}
              onClick={() => {
                void Promise.all([flowsQuery.refetch(), runsQuery.refetch()]);
              }}
              variant="light"
            >
              {t("ui.system.runsRetry")}
            </Button>
          </Stack>
        </Alert>
      ) : null}
      {!isLoading && !isError ? (
        <ChangeCoverageBoard
          flows={flows}
          flowPath={(flowId) => systemFlowPath(workspaceName, flowId)}
          runs={runs}
          emptyAction={
            newFlowPath ? (
              <Button component={Link} to={newFlowPath}>
                {t("ui.flow.new")}
              </Button>
            ) : null
          }
          onOpenRun={(runId) => {
            void navigate(
              systemRunDetailPath(workspaceName, decodedSystemId, runId),
            );
          }}
          onStartRun={async (flowId) => {
            const run = await startRunMutation.mutateAsync({ flowId });
            void navigate(
              systemRunDetailPath(workspaceName, decodedSystemId, run.id),
            );
          }}
        />
      ) : null}
    </section>
  );
}
