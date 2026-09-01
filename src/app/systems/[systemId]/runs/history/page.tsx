import { Alert, Anchor, Button, Stack, Text, Title } from "@mantine/core";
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
import { RunHistoryEntries } from "./RunHistoryEntries";
import { RunHistoryEmptyState } from "./RunHistoryEmptyState";
import { RunHistoryFilters } from "./RunHistoryFilters";
import { HistoryPager } from "./HistoryPager";
import { RunHistoryResultControls } from "./RunHistoryResultControls";
import { runHistoryPaginationState } from "./runHistoryPaginationState";
import { systemFlowsForRunHistory } from "./systemFlowsForRunHistory";
import { paginateRunHistory } from "./runHistoryPagination";
import { useRunHistoryReturnTo } from "./use-run-history-return-to";
import { useNewSystemFlowPathForRunHistory } from "./use-new-system-flow-path-for-run-history";
import { AttentionRunHistoryNotice } from "./AttentionRunHistoryNotice";
export function SystemRunHistoryPage() {
  const { systemId = "", workspaceName } = useParams();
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
  const runsPath = systemRunsPath(workspaceName, decodedSystemId);
  const newFlowPath = useNewSystemFlowPathForRunHistory(
    decodedSystemId,
    workspaceName,
  );
  const isLoading = flowsQuery.isLoading || runsQuery.isLoading;
  const isError = flowsQuery.isError || runsQuery.isError;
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
      <RunHistoryFilters
        environmentKeys={environmentKeys}
        filters={filters}
        flows={flows}
        onChange={(update) =>
          setSearchParameters(
            serializeSystemRunHistoryFilters({ ...update(filters), page: 1 }),
            {
              replace: true,
            },
          )
        }
      />
      <AttentionRunHistoryNotice attentionOnly={filters.attentionOnly} />
      {isLoading ? (
        <Text aria-live="polite" c="dimmed">
          {t("ui.system.runHistoryLoading")}
        </Text>
      ) : null}
      {isError ? (
        <Alert
          color="red"
          role="alert"
          title={t("ui.system.runHistoryLoadFailed")}
        >
          <Button
            loading={flowsQuery.isFetching || runsQuery.isFetching}
            onClick={() => {
              void Promise.all([flowsQuery.refetch(), runsQuery.refetch()]);
            }}
            variant="light"
          >
            {t("ui.system.runHistoryRetry")}
          </Button>
        </Alert>
      ) : null}
      {!isLoading && !isError ? (
        <RunHistoryResultControls
          flows={flows}
          page={page}
          pageCount={pageCount}
          runs={runs}
        />
      ) : null}
      {!isLoading && !isError && runs.length > 0 ? (
        <HistoryPager
          onPageChange={(nextPage) =>
            setSearchParameters(
              serializeSystemRunHistoryFilters({ ...filters, page: nextPage }),
              { replace: true },
            )
          }
          page={page}
          pageCount={pageCount}
        />
      ) : null}
      {!isLoading && !isError ? (
        <RunHistoryEntries
          flows={flows}
          runs={paginateRunHistory(runs, page)}
          returnTo={returnTo}
          systemId={decodedSystemId}
          workspaceName={workspaceName}
        />
      ) : null}
      {!isLoading && !isError && runs.length === 0 ? (
        <RunHistoryEmptyState
          hasFlows={flows.length > 0}
          hasRecordedRuns={systemRuns.length > 0}
          newFlowPath={newFlowPath}
          onClearFilters={() => setSearchParameters({}, { replace: true })}
          runsPath={runsPath}
        />
      ) : null}
    </Stack>
  );
}
