import { Anchor, Stack, Text, Title } from "@mantine/core";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useMemo } from "react";
import { useTranslation } from "../../../../../i18n";
import { useFlowsQuery, useRunsQuery } from "../../../../queries/flowsAndRuns";
import { filterSystemRuns, systemRunHistoryData } from "./runHistory";
import {
  parseSystemRunHistoryFilters,
  serializeSystemRunHistoryFilters,
} from "./historyFilterState";
import { systemRunsPath } from "../runNavigation";
import { runHistoryPaginationState } from "./runHistoryPaginationState";
import { systemFlowsForRunHistory } from "./systemFlowsForRunHistory";
import { useRunHistoryReturnTo } from "./use-run-history-return-to";
import { useNewSystemFlowPathForRunHistory } from "./use-new-system-flow-path-for-run-history";
import { SystemRunHistoryContent } from "./SystemRunHistoryContent";
import { SystemRunHistoryResourceState } from "./SystemRunHistoryResourceState";
import {
  systemRunHistoryResourceState,
  unavailableSystemRunHistoryResources,
} from "./system-run-history-resource-state";

export function SystemRunHistoryPage() {
  const {
    systemId = "",
    workspaceId: routeWorkspaceId,
    workspaceName,
  } = useParams();
  const returnTo = useRunHistoryReturnTo();
  const [searchParameters, setSearchParameters] = useSearchParams();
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
        <Anchor component={Link} to={runsPath} w="fit-content">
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
          onClearFilters={() => setSearchParameters({}, { replace: true })}
          onFiltersChange={(update) =>
            setSearchParameters(
              serializeSystemRunHistoryFilters({ ...update(filters), page: 1 }),
              { replace: true },
            )
          }
          onPageChange={(nextPage) =>
            setSearchParameters(
              serializeSystemRunHistoryFilters({ ...filters, page: nextPage }),
              { replace: true },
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
