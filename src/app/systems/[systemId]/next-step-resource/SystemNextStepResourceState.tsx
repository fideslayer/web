import { Alert, Button, Group, List, Loader, Stack, Text } from "@mantine/core";
import { useTranslation } from "../../../../i18n";
import type {
  SystemNextStepResource,
  SystemNextStepResourceState as ResourceState,
} from "./system-next-step-resource-state";

type SystemNextStepResourceStateProperties = {
  isRetrying: boolean;
  onRetry: () => void;
  state: Exclude<ResourceState, "ready">;
  unavailableResources: SystemNextStepResource[];
};

export function SystemNextStepResourceState({
  isRetrying,
  onRetry,
  state,
  unavailableResources,
}: SystemNextStepResourceStateProperties) {
  const { t } = useTranslation();
  const unavailableResourceLabel = (resource: SystemNextStepResource) => {
    if (resource === "environments")
      return t("ui.system.nextStepEnvironmentsUnavailable");
    if (resource === "flows") return t("ui.system.nextStepFlowsUnavailable");
    if (resource === "reports")
      return t("ui.system.nextStepReportsUnavailable");
    return t("ui.system.nextStepRunsUnavailable");
  };

  if (state === "loading")
    return (
      <div className="settings-card">
        <Group aria-live="polite" gap="xs">
          <Loader size="sm" />
          <Text c="var(--fl-color-text-default)">
            {t("ui.system.nextStepLoading")}
          </Text>
        </Group>
      </div>
    );

  return (
    <div className="settings-card">
      <h3>{t("ui.system.nextStepTitle")}</h3>
      <Alert
        color="red"
        role="alert"
        title={t("ui.system.nextStepUnavailable")}
      >
        <Stack align="flex-start" gap="xs">
          <Text>{t("ui.system.nextStepUnavailableDescription")}</Text>
          <List>
            {unavailableResources.map((resource) => (
              <List.Item key={resource}>
                {unavailableResourceLabel(resource)}
              </List.Item>
            ))}
          </List>
          <Button loading={isRetrying} onClick={onRetry} variant="light">
            {t("ui.system.retry")}
          </Button>
        </Stack>
      </Alert>
    </div>
  );
}
