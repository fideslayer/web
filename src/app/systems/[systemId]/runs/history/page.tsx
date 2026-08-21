import { Anchor, Paper, Stack, Text, Title } from "@mantine/core";
import { Link, useParams } from "react-router-dom";
import { useMemo, useState } from "react";
import { useTranslation } from "../../../../../i18n";
import { runStatusLabel } from "../../../../../runStatus";
import { APP_PATHS } from "../../../../paths";
import { useFlowsQuery, useRunsQuery } from "../../../../queries/flowsAndRuns";
import { filterSystemRuns, type SystemRunHistoryFilters } from "./runHistory";
import { RunHistoryFilters } from "./RunHistoryFilters";

export function SystemRunHistoryPage() {
  const { systemId = "", workspaceName } = useParams();
  const decodedSystemId = decodeURIComponent(systemId);
  const { t } = useTranslation();
  const flowsQuery = useFlowsQuery();
  const runsQuery = useRunsQuery();
  const [filters, setFilters] = useState<SystemRunHistoryFilters>({
    flowId: "all",
    query: "",
    sort: "newest",
    status: "all",
  });
  const flows = (flowsQuery.data ?? []).filter(
    (flow) => flow.system_id === decodedSystemId,
  );
  const flowIds = new Set(flows.map((flow) => flow.id));
  const runs = useMemo(
    () =>
      filterSystemRuns(
        (runsQuery.data ?? []).filter((run) => flowIds.has(run.flow_id)),
        filters,
      ),
    [filters, runsQuery.data],
  );
  const runsPath = workspaceName
    ? APP_PATHS.workspaceSystemRuns(workspaceName, decodedSystemId)
    : APP_PATHS.systemRuns(decodedSystemId);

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
        setFilters={setFilters}
      />

      {runs.map((run) => (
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
              to={APP_PATHS.systemRun(decodedSystemId, run.id)}
              w="fit-content"
            >
              {runStatusLabel[run.status]}
            </Anchor>
          </Stack>
        </Paper>
      ))}
      {!runsQuery.isLoading && runs.length === 0 ? (
        <Text c="dimmed">{t("ui.system.noRuns")}</Text>
      ) : null}
    </Stack>
  );
}
