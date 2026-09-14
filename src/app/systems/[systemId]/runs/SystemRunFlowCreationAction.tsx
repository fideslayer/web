import { Button, Text } from "@mantine/core";
import Link from "next/link";
import { useTranslation } from "../../../../i18n";

type SystemRunFlowCreationActionProperties = {
  newFlowPath: string | null;
};

export function SystemRunFlowCreationAction({
  newFlowPath,
}: SystemRunFlowCreationActionProperties) {
  const { t } = useTranslation();

  if (!newFlowPath)
    return <Text c="dimmed">{t("ui.system.flowsWorkspaceRequired")}</Text>;

  return (
    <Button component={Link} href={newFlowPath}>
      {t("ui.flow.new")}
    </Button>
  );
}
