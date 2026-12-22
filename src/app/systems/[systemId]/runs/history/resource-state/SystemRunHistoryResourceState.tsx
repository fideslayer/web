import { Alert, Button, Group, List, Loader, Stack, Text } from "@mantine/core";
import { useTranslation } from "../../../../../../i18n";
import type {
  SystemRunHistoryResource,
  SystemRunHistoryResourceState as ResourceState,
} from "./system-run-history-resource-state";

type SystemRunHistoryResourceStateProperties = {
  isRetrying: boolean;
  onRetry: () => void;
  state: Exclude<ResourceState, "ready">;
  unavailableResources: SystemRunHistoryResource[];
};

export function SystemRunHistoryResourceState({
  isRetrying,
  onRetry,
  state,
  unavailableResources,
}: SystemRunHistoryResourceStateProperties) {
  const { t } = useTranslation();
  const unavailableResourceLabel = (resource: SystemRunHistoryResource) =>
    resource === "flows"
      ? t("ui.system.runHistoryFlowsUnavailable")
      : t("ui.system.runHistoryRunsUnavailable");

  if (state === "loading")
    return (
      <Group aria-live="polite" gap="xs">
        <Loader size="sm" />
        <Text c="dimmed">{t("ui.system.runHistoryLoading")}</Text>
      </Group>
    );

  return (
    <Alert color="red" role="alert" title={t("ui.system.runHistoryLoadFailed")}>
      <Stack align="flex-start" gap="xs">
        <Text>{t("ui.system.runHistoryLoadFailedDescription")}</Text>
        <List>
          {unavailableResources.map((resource) => (
            <List.Item key={resource}>
              {unavailableResourceLabel(resource)}
            </List.Item>
          ))}
        </List>
        {isRetrying && (
          <Group aria-live="polite" gap="xs">
            <Loader size="xs" />
            <Text c="dimmed" size="sm">
              {t("ui.system.runHistoryRetrying")}
            </Text>
          </Group>
        )}
        <Button loading={isRetrying} onClick={onRetry} variant="light">
          {t("ui.system.runHistoryRetry")}
        </Button>
      </Stack>
    </Alert>
  );
}
