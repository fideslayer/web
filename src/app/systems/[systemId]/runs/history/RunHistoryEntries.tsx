import { Anchor, Badge, Paper, Stack, Text, Title } from "@mantine/core";
import Link from "next/link";
import type { Flow, Run } from "../../../../../api";
import { useTranslation } from "../../../../../i18n";
import { runStatusLabel } from "../../../../../runStatus";
import { systemRunDetailPath } from "../runNavigation";

type RunHistoryEntriesProps = {
  flows: Flow[];
  runs: Run[];
  returnTo: string;
  systemId: string;
  workspaceId: string | undefined;
  workspaceName: string | undefined;
};

export function RunHistoryEntries({
  flows,
  runs,
  returnTo,
  systemId,
  workspaceId,
  workspaceName,
}: RunHistoryEntriesProps) {
  const { t } = useTranslation();

  return runs.map((run) => (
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
          {flows.find((flow) => flow.id === run.flow_id)?.name ?? run.flow_id}
        </Title>
        {run.archived_at ? (
          <Badge w="fit-content">{t("ui.runs.archived")}</Badge>
        ) : null}
        <Text className="muted" size="sm">
          {new Date(run.created_at).toLocaleString()}
        </Text>
        <Text className="muted" size="sm">
          {t("ui.system.filterEnvironment")}:{" "}
          {run.environment_key ?? t("ui.system.noEnvironment")}
        </Text>
        <Text className="muted" size="sm">
          {t("ui.review.title")}:{" "}
          {run.review_decision === "pass"
            ? t("ui.review.accept")
            : run.review_decision === "block"
              ? t("ui.coverage.state.blocked")
              : run.review_decision === "exception"
                ? t("ui.review.exception")
                : t("ui.system.unreviewed")}
        </Text>
        <Anchor
          component={Link}
          href={systemRunDetailPath(
            workspaceName,
            systemId,
            run.id,
            returnTo,
            workspaceId,
          )}
          w="fit-content"
        >
          {runStatusLabel[run.status]}
        </Anchor>
      </Stack>
    </Paper>
  ));
}
