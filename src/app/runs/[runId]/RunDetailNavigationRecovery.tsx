import { Alert, Button, List, Stack, Text } from "@mantine/core";
import { useTranslation } from "../../../i18n";
import type { RunDetailNavigationResource } from "./run-detail-navigation-resource-state";

type RunDetailNavigationRecoveryProperties = {
  isRetrying: boolean;
  onRetry: () => void;
  unavailableResources: RunDetailNavigationResource[];
};

export function RunDetailNavigationRecovery({
  isRetrying,
  onRetry,
  unavailableResources,
}: RunDetailNavigationRecoveryProperties) {
  const { t } = useTranslation();
  const resourceLabel = (resource: RunDetailNavigationResource) =>
    resource === "flows"
      ? t("ui.runDetail.flowsUnavailable")
      : t("ui.runDetail.runsUnavailable");

  return (
    <Alert
      color="yellow"
      role="status"
      title={t("ui.runDetail.contextUnavailable")}
    >
      <Stack align="flex-start" gap="xs">
        <Text>{t("ui.runDetail.contextUnavailableDescription")}</Text>
        <List>
          {unavailableResources.map((resource) => (
            <List.Item key={resource}>{resourceLabel(resource)}</List.Item>
          ))}
        </List>
        <Button loading={isRetrying} onClick={onRetry} variant="light">
          {t("ui.runDetail.retryContext")}
        </Button>
      </Stack>
    </Alert>
  );
}
