import {
  Alert,
  Anchor,
  Button,
  Paper,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useMemo } from "react";
import { useTranslation } from "../../../../../i18n";
import { runStatusLabel } from "../../../../../runStatus";
import { APP_PATHS } from "../../../../paths";
import { useFlowsQuery, useRunsQuery } from "../../../../queries/flowsAndRuns";
import {
  filterSystemRuns,
  parseSystemRunHistoryFilters,
  serializeSystemRunHistoryFilters,
} from "./runHistory";
import { systemRunDetailPath } from "../runNavigation";
import { RunHistoryFilters } from "./RunHistoryFilters";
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
  const flowIds = useMemo(() => new Set(flows.map((flow) => flow.id)), [flows]);
  const runs = useMemo(
    () =>
      filterSystemRuns(
        (runsQuery.data ?? []).filter((run) => flowIds.has(run.flow_id)),
        filters,
      ),
    [filters, flowIds, runsQuery.data],
  );
  const runsPath = workspaceName
    ? APP_PATHS.workspaceSystemRuns(workspaceName, decodedSystemId)
    : APP_PATHS.systemRuns(decodedSystemId);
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
        filters={filters}
        flows={flows}
        onChange={(update) =>
          setSearchParameters(
            serializeSystemRunHistoryFilters(update(filters)),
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
          {t("ui.system.runHistoryResults", { count: String(runs.length) })}
        </Text>
      ) : null}
      {!isLoading && !isError
        ? runs.map((run) => (
            <Paper
              component="article"
              className="settings-link-card"
              key={run.id}
              p="md"
              radius="md"
              withBorder
            >
              <Stack gap="xs">
                <Title order={3} size="h4">
                  {flows.find((flow) => flow.id === run.flow_id)?.name ??
                    run.flow_id}
                </Title>
                <Text className="muted" size="sm">
                  {new Date(run.created_at).toLocaleString()}
                </Text>
                <Anchor
                  component={Link}
                  to={systemRunDetailPath(
                    workspaceName,
                    decodedSystemId,
                    run.id,
                  )}
                  w="fit-content"
                >
                  {runStatusLabel[run.status]}
                </Anchor>
              </Stack>
            </Paper>
          ))
        : null}
      {!isLoading && !isError && runs.length === 0 ? (
        <Text c="dimmed">{t("ui.system.noRuns")}</Text>
      ) : null}
    </Stack>
  );
}
