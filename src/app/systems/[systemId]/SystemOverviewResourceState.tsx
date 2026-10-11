import { Alert, Button, Group, Loader, Stack, Text } from "@mantine/core";
import Link from "next/link";
import { useTranslation } from "../../../i18n";
import { APP_PATHS } from "../../paths";
import type { SystemOverviewResourceState as ResourceState } from "./system-overview-resource-state";

type SystemOverviewResourceStateProperties = {
  isRetrying: boolean;
  onRetry: () => void;
  state: Exclude<ResourceState, "ready">;
};

export function SystemOverviewResourceState({
  isRetrying,
  onRetry,
  state,
}: SystemOverviewResourceStateProperties) {
  const { t } = useTranslation();

  if (state === "loading")
    return (
      <Group aria-live="polite" gap="xs">
        <Loader size="sm" />
        <Text c="dimmed">{t("ui.system.loading")}</Text>
      </Group>
    );

  if (state === "missing")
    return (
      <Alert
        bg="var(--mantine-color-body)"
        color="gray"
        role="alert"
        styles={{ title: { color: "var(--mantine-color-text)" } }}
        title={t("ui.system.notFound")}
      >
        <Stack align="flex-start" gap="xs">
          <Text>{t("ui.system.notFoundDescription")}</Text>
          <Button component={Link} href={APP_PATHS.home} variant="default">
            {t("ui.system.returnToSystems")}
          </Button>
        </Stack>
      </Alert>
    );

  return (
    <Alert
      bg="var(--mantine-color-body)"
      color="gray"
      role="alert"
      styles={{ title: { color: "var(--mantine-color-text)" } }}
      title={t("ui.system.loadFailed")}
    >
      <Stack align="flex-start" gap="xs">
        <Text>{t("ui.system.loadFailedDescription")}</Text>
        <Button loading={isRetrying} onClick={onRetry} variant="default">
          {t("ui.system.retry")}
        </Button>
        <Button component={Link} href={APP_PATHS.home} variant="default">
          {t("ui.system.returnToSystems")}
        </Button>
      </Stack>
    </Alert>
  );
}
