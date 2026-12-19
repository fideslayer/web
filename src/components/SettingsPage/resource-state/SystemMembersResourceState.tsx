import { Alert, Button, Group, Loader, Stack, Text } from "@mantine/core";
import { useTranslation } from "../../../i18n";
import type { SystemMembersResourceState as ResourceState } from "./system-members-resource-state";

type SystemMembersResourceStateProps = {
  isRetrying: boolean;
  onRetry: () => void;
  state: ResourceState;
};

export function SystemMembersResourceState({
  isRetrying,
  onRetry,
  state,
}: SystemMembersResourceStateProps) {
  const { t } = useTranslation();

  if (state === "loading") {
    return (
      <Group aria-live="polite" gap="xs">
        <Loader size="sm" />
        <Text c="dimmed">{t("ui.system.accessLoading")}</Text>
      </Group>
    );
  }

  if (state !== "unavailable") return null;

  return (
    <Alert color="red" role="alert" title={t("ui.system.accessLoadError")}>
      <Stack align="flex-start" gap="xs">
        <Text>{t("ui.system.accessLoadErrorDescription")}</Text>
        <Button loading={isRetrying} onClick={onRetry} variant="light">
          {t("ui.system.retry")}
        </Button>
      </Stack>
    </Alert>
  );
}
