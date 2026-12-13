import { Paper, Stack, Text } from "@mantine/core";
import { useTranslation } from "../../../../i18n";
import { SystemReportCreationAction } from "./SystemReportCreationAction";
import { SystemReportFlowCreationAction } from "./SystemReportFlowCreationAction";

type SystemReportEmptyStateProps = {
  newFlowPath: string | null;
  returnPath: string;
  systemId: string;
  workspaceId: string | null;
  workspaceName: string | undefined;
};

export function SystemReportEmptyState({
  newFlowPath,
  returnPath,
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
          returnPath={returnPath}
          systemId={systemId}
          workspaceId={workspaceId}
          workspaceName={workspaceName}
        />
        <SystemReportFlowCreationAction newFlowPath={newFlowPath} />
      </Stack>
    </Paper>
  );
}
