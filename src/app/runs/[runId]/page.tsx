import { Anchor, Stack } from "@mantine/core";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { RunDetail } from "../../../components/RunDetail";
import { useTranslation } from "../../../i18n";
import { APP_PATHS } from "../../paths";
import { useFlowsQuery, useRunsQuery } from "../../queries/flowsAndRuns";
import {
  systemRunHistoryReturnPath,
  systemRunsPath,
} from "../../systems/[systemId]/runs/runNavigation";
import { RunFlowLink } from "./RunFlowLink";
import { unavailableRunDetailNavigationResources } from "./run-detail-navigation-resource-state";
import { RunDetailNavigationRecovery } from "./RunDetailNavigationRecovery";

export function RunDetailPage() {
  const router = useRouter();
  const { runId, systemId, workspaceId, workspaceName } =
    useParams<Record<string, string>>() ?? {};
  const searchParameters = new URLSearchParams(useSearchParams()?.toString());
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
  const unavailableResources = unavailableRunDetailNavigationResources({
    flows: flowsQuery,
    runs: runsQuery,
  });

  const systemRuns = systemId
    ? systemRunsPath(workspaceName, systemId, workspaceId)
    : null;
  const returnPath = systemRunHistoryReturnPath(
    searchParameters.get("returnTo"),
    systemRuns ?? APP_PATHS.home,
  );
  const returnsToHistory = returnPath !== systemRuns;

  return (
    <>
      <Stack gap="xs">
        {systemId ? (
          <Anchor component={Link} href={returnPath} w="fit-content">
            {returnsToHistory
              ? t("ui.system.runHistory")
              : t("ui.system.backToRuns")}
          </Anchor>
        ) : null}
        <RunFlowLink
          flow={flow}
          workspaceId={workspaceId}
          workspaceName={workspaceName}
        />
      </Stack>
      {unavailableResources.length > 0 ? (
        <RunDetailNavigationRecovery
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
          unavailableResources={unavailableResources}
        />
      ) : null}
      <RunDetail
        flow={flow}
        runId={runId}
        onChanged={refreshRun}
        onDeleted={() => router.push(returnPath)}
      />
    </>
  );
}
