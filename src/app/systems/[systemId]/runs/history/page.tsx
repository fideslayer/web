import {
  Alert,
  Anchor,
  Button,
  Pagination,
  Stack,
  Text,
  Title,
} from "@mantine/core";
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
import { RunHistoryFilters } from "./RunHistoryFilters";
import {
  normalizeRunHistoryPage,
  paginateRunHistory,
  runHistoryPageCount,
} from "./runHistoryPagination";
export function SystemRunHistoryPage() {
  const { systemId = "", workspaceName } = useParams();
  const [searchParameters, setSearchParameters] = useSearchParams();
  const decodedSystemId = decodeURIComponent(systemId);
  const { t } = useTranslation();
  const flowsQuery = useFlowsQuery();
  const runsQuery = useRunsQuery();
  const filters = useMemo(
    () => parseSystemRunHistoryFilters(searchParameters),
    [searchParameters],
  );
  const flows = useMemo(
    () =>
      (flowsQuery.data ?? []).filter(
        (flow) => flow.system_id === decodedSystemId,
      ),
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
  const pageCount = runHistoryPageCount(runs.length);
  const page = normalizeRunHistoryPage(filters.page, runs.length);
  const runsPath = systemRunsPath(workspaceName, decodedSystemId);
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
        <Text aria-live="polite" className="muted" size="sm">
          {t("ui.system.runHistoryResults", {
            count: String(runs.length),
            page: String(page),
            pageCount: String(pageCount),
          })}
        </Text>
      ) : null}
      {!isLoading && !isError && runs.length > 0 ? (
        <Pagination
          aria-label={t("ui.system.runHistoryPagination")}
          mx="auto"
          onChange={(nextPage) =>
            setSearchParameters(
              serializeSystemRunHistoryFilters({
                ...filters,
                page: nextPage,
              }),
              { replace: true },
            )
          }
          total={pageCount}
          value={page}
        />
      ) : null}
      {!isLoading && !isError ? (
        <RunHistoryEntries
          flows={flows}
          runs={paginateRunHistory(runs, page)}
          systemId={decodedSystemId}
          workspaceName={workspaceName}
        />
      ) : null}
      {!isLoading && !isError && runs.length === 0 ? (
        <Text c="dimmed">{t("ui.system.noRuns")}</Text>
      ) : null}
    </Stack>
  );
}
