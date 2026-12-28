import { Alert, Button, Group, List, Loader, Stack, Text } from "@mantine/core";
import { useTranslation } from "../../../../i18n";
import type {
  RunSetupResource,
  RunSetupResourceState as ResourceState,
} from "./run-setup-resource-state";

type RunSetupResourceStateProperties = {
  isRetrying: boolean;
  onRetry: () => void;
  state: Exclude<ResourceState, "ready">;
  unavailableResources: RunSetupResource[];
};

export function RunSetupResourceState({
  isRetrying,
  onRetry,
  state,
  unavailableResources,
}: RunSetupResourceStateProperties) {
  const { t } = useTranslation();
  const unavailableResourceLabel = (resource: RunSetupResource) =>
    resource === "flows"
      ? t("ui.newRun.flowsUnavailable")
      : t("ui.newRun.reportsUnavailable");

  if (state === "loading")
    return (
      <Group aria-live="polite" gap="xs">
        <Loader size="sm" />
        <Text c="dimmed">{t("ui.newRun.loading")}</Text>
      </Group>
    );

  return (
    <Alert color="red" role="alert" title={t("ui.newRun.loadFailed")}>
      <Stack align="flex-start" gap="xs">
        <Text>{t("ui.newRun.loadFailedDescription")}</Text>
        <List>
          {unavailableResources.map((resource) => (
            <List.Item key={resource}>
              {unavailableResourceLabel(resource)}
            </List.Item>
          ))}
        </List>
        <Button loading={isRetrying} onClick={onRetry} variant="light">
          {t("ui.newRun.retry")}
        </Button>
      </Stack>
    </Alert>
  );
}
