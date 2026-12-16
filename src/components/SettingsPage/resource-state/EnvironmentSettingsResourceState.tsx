import { Alert, Button, Group, Loader, Stack, Text } from "@mantine/core";
import { useTranslation } from "../../../i18n";
import type { EnvironmentSettingsResourceState as ResourceState } from "./environment-settings-resource-state";

type EnvironmentSettingsResourceStateProps = {
  isRetrying: boolean;
  onRetry: () => void;
  state: ResourceState;
};

export function EnvironmentSettingsResourceState({
  isRetrying,
  onRetry,
  state,
}: EnvironmentSettingsResourceStateProps) {
  const { t } = useTranslation();

  if (state === "loading") {
    return (
      <Group aria-live="polite" gap="xs">
        <Loader size="sm" />
        <Text c="dimmed">{t("ui.env.loading")}</Text>
      </Group>
    );
  }

  if (state !== "unavailable") return null;

  return (
    <Alert color="red" role="alert" title={t("ui.env.loadFailed")}>
      <Stack align="flex-start" gap="xs">
        <Text>{t("ui.env.loadFailedDescription")}</Text>
        <Button loading={isRetrying} onClick={onRetry} variant="light">
          {t("ui.env.retry")}
        </Button>
      </Stack>
    </Alert>
  );
}
