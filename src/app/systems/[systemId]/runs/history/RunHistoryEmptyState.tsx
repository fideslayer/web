import { Button, Paper, Stack, Text } from "@mantine/core";
import { Link } from "react-router-dom";
import { useTranslation } from "../../../../../i18n";

type RunHistoryEmptyStateProps = {
  hasFlows: boolean;
  hasRecordedRuns: boolean;
  newFlowPath: string | null;
  onClearFilters: () => void;
  runsPath: string;
};

export function RunHistoryEmptyState({
  hasFlows,
  hasRecordedRuns,
  newFlowPath,
  onClearFilters,
  runsPath,
}: RunHistoryEmptyStateProps) {
  const { t } = useTranslation();

  return (
    <Paper className="empty" p="xl" withBorder>
      <Stack align="flex-start" gap="sm">
        <Text>
          {hasRecordedRuns
            ? t("ui.system.runHistoryNoMatches")
            : t("ui.system.runHistoryEmpty")}
        </Text>
        {hasRecordedRuns ? (
          <Button onClick={onClearFilters} variant="light">
            {t("ui.system.clearRunFilters")}
          </Button>
        ) : hasFlows ? (
          <Button component={Link} to={runsPath}>
            {t("ui.system.runHistoryStartRun")}
          </Button>
        ) : newFlowPath ? (
          <Button component={Link} to={newFlowPath}>
            {t("ui.flow.new")}
          </Button>
        ) : (
          <Text c="dimmed">{t("ui.system.flowsWorkspaceRequired")}</Text>
        )}
      </Stack>
    </Paper>
  );
}
