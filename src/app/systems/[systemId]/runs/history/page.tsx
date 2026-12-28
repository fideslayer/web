import { Anchor, Stack, Text, Title } from "@mantine/core";
import Link from "next/link";
import {
  useParams,
  useSearchParams,
  usePathname,
  useRouter,
} from "next/navigation";
import { useMemo } from "react";
import { useTranslation } from "../../../../../i18n";
import { useFlowsQuery, useRunsQuery } from "../../../../queries/flowsAndRuns";
import { filterSystemRuns, systemRunHistoryData } from "./core/runHistory";
import {
  parseSystemRunHistoryFilters,
  serializeSystemRunHistoryFilters,
} from "./filters/historyFilterState";
import { systemRunsPath } from "../runNavigation";
import { runHistoryPaginationState } from "./pagination/runHistoryPaginationState";
import { systemFlowsForRunHistory } from "./systemFlowsForRunHistory";
import { useRunHistoryReturnTo } from "./hooks/use-run-history-return-to";
import { useNewSystemFlowPathForRunHistory } from "./hooks/use-new-system-flow-path-for-run-history";
import { SystemRunHistoryContent } from "./SystemRunHistoryContent";
import { SystemRunHistoryResourceState } from "./resource-state/SystemRunHistoryResourceState";
import {
  systemRunHistoryResourceState,
  unavailableSystemRunHistoryResources,
} from "./resource-state/system-run-history-resource-state";

export function SystemRunHistoryPage() {
  const {
    systemId = "",
    workspaceId: routeWorkspaceId,
    workspaceName,
  } = useParams<Record<string, string>>() ?? {};
  const returnTo = useRunHistoryReturnTo();
  const searchParameters = new URLSearchParams(useSearchParams()?.toString());
  const queryPathname = usePathname();
  const queryRouter = useRouter();
  const replaceSearchParameters = (
    parameters: URLSearchParams | Record<string, string>,
  ) => {
    const query = new URLSearchParams(parameters).toString();
    queryRouter.replace(`${queryPathname}${query ? `?${query}` : ""}`, {
      scroll: false,
    });
  };
  const decodedSystemId = decodeURIComponent(systemId);
  const { t } = useTranslation();

  const flowsQuery = useFlowsQuery();
  const runsQuery = useRunsQuery();
  const filters = parseSystemRunHistoryFilters(searchParameters);
  const flows = useMemo(
    () => systemFlowsForRunHistory(flowsQuery.data ?? [], decodedSystemId),
    [decodedSystemId, flowsQuery.data],
  );
  const { environmentKeys, systemRuns } = useMemo(
    () => systemRunHistoryData(runsQuery.data ?? [], flows),
    [flows, runsQuery.data],
  );
  const runs = useMemo(
    () => filterSystemRuns(systemRuns, filters, flows),
    [filters, flows, systemRuns],
  );
  const { page, pageCount } = runHistoryPaginationState(
    filters.page,
    runs.length,
  );
  const runsPath = systemRunsPath(
    workspaceName,
    decodedSystemId,
    routeWorkspaceId,
  );
  const newFlowPath = useNewSystemFlowPathForRunHistory(
    decodedSystemId,
    workspaceName,
  );
  const resourceState = systemRunHistoryResourceState({
    flows: flowsQuery,
    runs: runsQuery,
  });
  const unavailableResources = unavailableSystemRunHistoryResources({
    flows: flowsQuery,
    runs: runsQuery,
  });
  return (
    <Stack
      component="section"
      className="system-home"
      aria-labelledby="system-run-history-title"
    >
      <Stack className="page-header" gap="xs">
        <Text className="eyebrow" size="sm">
          {t("ui.system.runsEyebrow")}
        </Text>
        <Title id="system-run-history-title" order={2}>
          {t("ui.system.runHistory")}
        </Title>
        <Text className="muted">{t("ui.system.runHistoryDescription")}</Text>
        <Anchor component={Link} href={runsPath} w="fit-content">
          {t("ui.system.backToRuns")}
        </Anchor>
      </Stack>
      {resourceState !== "ready" ? (
        <SystemRunHistoryResourceState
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
      ) : null}
      {resourceState === "ready" ? (
        <SystemRunHistoryContent
          environmentKeys={environmentKeys}
          filters={filters}
          flows={flows}
          newFlowPath={newFlowPath}
          onClearFilters={() => replaceSearchParameters({})}
          onFiltersChange={(update) =>
            replaceSearchParameters(
              serializeSystemRunHistoryFilters({ ...update(filters), page: 1 }),
            )
          }
          onPageChange={(nextPage) =>
            replaceSearchParameters(
              serializeSystemRunHistoryFilters({ ...filters, page: nextPage }),
            )
          }
          page={page}
          pageCount={pageCount}
          returnTo={returnTo}
          runs={runs}
          runsPath={runsPath}
          systemId={decodedSystemId}
          systemRuns={systemRuns}
          workspaceId={routeWorkspaceId}
          workspaceName={workspaceName}
        />
      ) : null}
    </Stack>
  );
}
