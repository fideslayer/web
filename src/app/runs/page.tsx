import {
  Alert,
  Anchor,
  Button,
  Group,
  Loader,
  Paper,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import Link from "next/link";
import { useTranslation } from "../../i18n";
import { runStatusLabel } from "../../run-types/runStatus";
import { APP_PATHS } from "../paths";
import { useFlowsQuery, useRunsQuery } from "../queries/flowsAndRuns";
import { useWorkspaceReportScope } from "../reports/workspace-report-scope";
import { systemRunDetailPath } from "../systems/[systemId]/runs/runNavigation";
import { runListVerdict, runListVerdictWord } from "./runListVerdict";

export function RunsPage() {
  const { locale, t } = useTranslation();
  const { workspaceName } = useWorkspaceReportScope();
  const flowsQuery = useFlowsQuery();
  const runsQuery = useRunsQuery();
  const flows = flowsQuery.data ?? [];
  const runs = [...(runsQuery.data ?? [])].sort((a, b) =>
    b.created_at.localeCompare(a.created_at),
  );
  const newRunPath = APP_PATHS.workspaceNewRun(workspaceName);
  const newRunButton = (
    <Button
      component={Link}
      disabled={!workspaceName}
      href={newRunPath}
      w="fit-content"
    >
      {t("ui.workspaceRuns.newRun")}
    </Button>
  );

  return (
    <section className="reports-page" aria-labelledby="workspace-runs-title">
      <Stack className="page-header" gap="xs">
        <Title id="workspace-runs-title" order={2}>
          {t("ui.runs.title")}
        </Title>
        <Text c="var(--fl-color-text-muted)">
          {t("ui.workspaceRuns.description")}
        </Text>
        {newRunButton}
      </Stack>
      {runsQuery.isPending || flowsQuery.isPending ? (
        <Group aria-live="polite" gap="xs">
          <Loader size="sm" />
          <Text c="dimmed">{t("ui.workspaceRuns.loading")}</Text>
        </Group>
      ) : null}
      {runsQuery.isError ? (
        <Alert color="red" role="alert" title={t("ui.system.runsUnavailable")}>
          <Button onClick={() => void runsQuery.refetch()} variant="light">
            {t("ui.system.runsRetry")}
          </Button>
        </Alert>
      ) : null}
      {runsQuery.isSuccess && !flowsQuery.isPending && runs.length === 0 ? (
        <Paper className="empty" withBorder p="xl">
          <Stack align="flex-start">
            <Text>{t("ui.runs.none")}</Text>
            {newRunButton}
          </Stack>
        </Paper>
      ) : null}
      {runsQuery.isSuccess && !flowsQuery.isPending && runs.length > 0 ? (
        <Stack
          component="ul"
          gap="sm"
          m={0}
          p={0}
          style={{ listStyle: "none" }}
        >
          {runs.map((run) => {
            const flow = flows.find(({ id }) => id === run.flow_id);
            const verdict = runListVerdict(run);
            return (
              <li key={run.id}>
                <Paper withBorder p="md">
                  <Group justify="space-between" wrap="nowrap">
                    <Stack gap={2}>
                      <Anchor
                        component={Link}
                        fw={600}
                        href={
                          flow?.system_id
                            ? systemRunDetailPath(
                                workspaceName,
                                flow.system_id,
                                run.id,
                              )
                            : APP_PATHS.run(run.id)
                        }
                      >
                        {flow?.name ?? run.flow_id}
                      </Anchor>
                      <Text c="var(--fl-color-text-muted)" size="sm">
                        {new Date(run.created_at).toLocaleString(locale)}
                      </Text>
                    </Stack>
                    <Text
                      fw={700}
                      style={{
                        color:
                          verdict === "go"
                            ? "var(--fl-color-go)"
                            : verdict === "no-go"
                              ? "var(--fl-color-nogo)"
                              : "var(--fl-color-text-muted)",
                      }}
                    >
                      {verdict
                        ? runListVerdictWord(verdict)
                        : runStatusLabel[run.status]}
                    </Text>
                  </Group>
                </Paper>
              </li>
            );
          })}
        </Stack>
      ) : null}
    </section>
  );
}
