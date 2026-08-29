import { Button, Text } from "@mantine/core";
import { Link } from "react-router-dom";
import { useTranslation } from "../../../../i18n";

type SystemReportFlowCreationActionProps = {
  newFlowPath: string | null;
};

export function SystemReportFlowCreationAction({
  newFlowPath,
}: SystemReportFlowCreationActionProps) {
  const { t } = useTranslation();

  if (!newFlowPath)
    return <Text c="dimmed">{t("ui.system.flowsWorkspaceRequired")}</Text>;

  return (
    <Button component={Link} to={newFlowPath}>
      {t("ui.system.reportsCreateFlow")}
    </Button>
  );
}
