import { Alert, Button, Group, Loader, Stack, Text } from "@mantine/core";

import { useTranslation } from "../../../../../i18n";
import type { SystemSettingsResourceState as ResourceState } from "./system-settings-resource-state";

type SystemSettingsResourceStateProperties = {
  isRetrying: boolean;
  onRetry: () => void;
  state: Exclude<ResourceState, "ready">;
};

export function SystemSettingsResourceState({
  isRetrying,
  onRetry,
  state,
}: SystemSettingsResourceStateProperties) {
  const { t } = useTranslation();

  if (state === "loading")
    return (
      <Group aria-live="polite" gap="xs">
        <Loader size="sm" />
        <Text c="dimmed">{t("ui.system.loading")}</Text>
      </Group>
    );

  return (
    <Alert color="red" role="alert" title={t("ui.system.loadFailed")}>
      <Stack align="flex-start" gap="xs">
        <Text>{t("ui.system.loadFailedDescription")}</Text>
        {state === "unavailable" ? (
          <Button loading={isRetrying} onClick={onRetry} variant="light">
            {t("ui.system.retry")}
          </Button>
        ) : null}
      </Stack>
    </Alert>
  );
}
