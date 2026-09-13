import { Paper, Stack, Text } from "@mantine/core";
import { useTranslation } from "../../../../i18n";
import { SystemReportCreationAction } from "./SystemReportCreationAction";
import { SystemReportFlowCreationAction } from "./SystemReportFlowCreationAction";

type SystemReportEmptyStateProps = {
  newFlowPath: string | null;
  systemId: string;
  workspaceId: string | undefined;
  workspaceName: string | undefined;
};

export function SystemReportEmptyState({
  newFlowPath,
  systemId,
  workspaceId,
  workspaceName,
}: SystemReportEmptyStateProps) {
  const { t } = useTranslation();

  return (
    <Paper className="empty" withBorder p="xl">
      <Stack align="flex-start" gap="sm">
        <Text>{t("ui.system.reportsEmpty")}</Text>
        <SystemReportCreationAction
          systemId={systemId}
          workspaceId={workspaceId}
          workspaceName={workspaceName}
        />
        <SystemReportFlowCreationAction newFlowPath={newFlowPath} />
      </Stack>
    </Paper>
  );
}
