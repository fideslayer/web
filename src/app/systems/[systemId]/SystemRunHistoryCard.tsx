import { Button, Group, Loader, Stack, Text } from "@mantine/core";
import { APP_PATHS } from "../../paths";
import { useTranslation } from "../../../i18n";
import { useFlowsQuery, useRunsQuery } from "../../queries/flowsAndRuns";
import { workspaceIdSystemPath } from "../../workspace-routing/workspace-id-system-path";
import { systemRunHistoryCount } from "./run-readiness/systemRunHistoryReadiness";
import { ButtonLink } from "../../../components/ButtonLink/ButtonLink";

type SystemRunHistoryCardProps = {
  systemId: string;
  workspaceId: string | undefined;
  workspaceName: string | undefined;
};

export function SystemRunHistoryCard({
  systemId,
  workspaceId,
  workspaceName,
}: SystemRunHistoryCardProps) {
  const { t } = useTranslation();
  const flowsQuery = useFlowsQuery();
  const runsQuery = useRunsQuery();
  const historyPath = workspaceId
    ? workspaceIdSystemPath(workspaceId, systemId, "runs/history")
    : workspaceName
      ? APP_PATHS.workspaceSystemRunHistory(workspaceName, systemId)
      : APP_PATHS.systemRunHistory(systemId);
  const historyCount = systemRunHistoryCount(
    flowsQuery.data ?? [],
    runsQuery.data ?? [],
    systemId,
  );
  const isLoading = flowsQuery.isPending || runsQuery.isPending;
  const isError = flowsQuery.isError || runsQuery.isError;

  return (
    <div className="settings-card settings-link-card">
      <div>
        <h3>{t("ui.system.runHistory")}</h3>
        <p className="muted">{t("ui.system.runHistoryDescription")}</p>
        {isLoading ? (
          <Group aria-live="polite" gap="xs">
            <Loader size="sm" />
            <Text c="dimmed">{t("ui.system.runHistoryReadinessLoading")}</Text>
          </Group>
        ) : null}
        {isError ? (
          <Stack align="flex-start" gap="xs">
            <Text c="red" role="alert">
              {t("ui.system.runHistoryReadinessUnavailable")}
            </Text>
            <Button
              onClick={() => {
                void Promise.all([flowsQuery.refetch(), runsQuery.refetch()]);
              }}
              variant="light"
            >
              {t("ui.system.runHistoryRetry")}
            </Button>
          </Stack>
        ) : null}
        {!isLoading && !isError ? (
          <Text size="sm">
            {historyCount > 0
              ? t("ui.system.runHistoryReadinessCount", {
                  count: String(historyCount),
                })
              : t("ui.system.runHistoryReadinessNone")}
          </Text>
        ) : null}
      </div>
      <ButtonLink
        // screenshot-policy: nonvisual-navigation-rewire (preserve UUID workspace scope)
        href={historyPath}
      >
        {t("ui.system.runHistory")}
      </ButtonLink>
    </div>
  );
}
