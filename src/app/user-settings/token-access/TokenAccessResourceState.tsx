import { Alert, Button, Group, Loader, Stack, Text } from "@mantine/core";
import { useTranslation } from "../../../i18n";

import type { TokenAccessResourceState as ResourceState } from "./token-access-resource-state";

type TokenAccessResourceStateProps = {
  isRetrying: boolean;
  onRetry: () => void;
  state: Exclude<ResourceState, "ready">;
};

export function TokenAccessResourceState({
  isRetrying,
  onRetry,
  state,
}: TokenAccessResourceStateProps) {
  const { t } = useTranslation();

  if (state === "loading")
    return (
      <Group aria-live="polite" gap="xs">
        <Loader size="sm" />
        <Text c="dimmed">{t("ui.tokenAccess.loading")}</Text>
      </Group>
    );

  return (
    <Alert color="red" role="alert" title={t("ui.tokenAccess.title")}>
      <Stack align="flex-start" gap="xs">
        <Text>{t("ui.tokenAccess.loadError")}</Text>
        <Button loading={isRetrying} onClick={onRetry} variant="light">
          {t("ui.tokenAccess.retry")}
        </Button>
      </Stack>
    </Alert>
  );
}
