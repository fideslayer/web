import { Alert, Button, Group, Loader, Stack, Text } from "@mantine/core";

import { useTranslation } from "../../i18n";
import type { EnvironmentSystemResourceState as ResourceState } from "./environment-system-resource-state";

type EnvironmentSystemResourceStateProperties = {
  isRetrying: boolean;
  onRetry: () => void;
  state: Exclude<ResourceState, "ready">;
};

export function EnvironmentSystemResourceState({
  isRetrying,
  onRetry,
  state,
}: EnvironmentSystemResourceStateProperties) {
  const { t } = useTranslation();

  if (state === "loading")
    return (
      <Group aria-live="polite" gap="xs">
        <Loader size="sm" />
        <Text c="dimmed">{t("ui.system.loading")}</Text>
      </Group>
    );

  const isMissing = state === "missing";
  return (
    <Alert
      color="red"
      role="alert"
      title={
        isMissing
          ? t("ui.environments.systemMissingTitle")
          : t("ui.system.loadFailed")
      }
    >
      <Stack align="flex-start" gap="xs">
        <Text>
          {isMissing
            ? t("ui.environments.systemMissingDescription")
            : t("ui.system.loadFailedDescription")}
        </Text>
        {!isMissing ? (
          <Button loading={isRetrying} onClick={onRetry} variant="light">
            {t("ui.system.retry")}
          </Button>
        ) : null}
      </Stack>
    </Alert>
  );
}
