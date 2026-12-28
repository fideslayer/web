import { Alert, Button, Group, List, Loader, Stack, Text } from "@mantine/core";
import { useTranslation } from "../../../../i18n";
import type {
  SystemRunsResource,
  SystemRunsResourceState as ResourceState,
} from "./resource-state/system-runs-resource-state";

type SystemRunsResourceStateProperties = {
  isRetrying: boolean;
  onRetry: () => void;
  state: Exclude<ResourceState, "ready">;
  unavailableResources: SystemRunsResource[];
};

export function SystemRunsResourceState({
  isRetrying,
  onRetry,
  state,
  unavailableResources,
}: SystemRunsResourceStateProperties) {
  const { t } = useTranslation();
  const unavailableResourceLabel = (resource: SystemRunsResource) =>
    resource === "flows"
      ? t("ui.system.flowsUnavailable")
      : t("ui.system.runsUnavailable");

  if (state === "loading")
    return (
      <Group aria-live="polite" gap="xs">
        <Loader size="sm" />
        <Text c="dimmed">{t("ui.system.runsLoading")}</Text>
      </Group>
    );

  return (
    <Alert color="red" role="alert" title={t("ui.system.runsLoadFailed")}>
      <Stack align="flex-start" gap="xs">
        <Text>{t("ui.system.runsLoadFailedDescription")}</Text>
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
              {t("ui.system.runsRetrying")}
            </Text>
          </Group>
        )}
        <Button loading={isRetrying} onClick={onRetry} variant="light">
          {t("ui.system.runsRetry")}
        </Button>
      </Stack>
    </Alert>
  );
}
