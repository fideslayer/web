import { Alert, Button, Group, Loader, Stack, Text } from "@mantine/core";
import { useTranslation } from "../../../i18n";

type FlowResourceStateProperties = {
  isError: boolean;
  isFetching: boolean;
  isMissing: boolean;
  isPending: boolean;
  onRetry: () => void;
};

export function FlowResourceState({
  isError,
  isFetching,
  isMissing,
  isPending,
  onRetry,
}: FlowResourceStateProperties) {
  const { t } = useTranslation();

  if (isPending) {
    return (
      <Group aria-live="polite" gap="xs">
        <Loader size="sm" />
        <Text c="dimmed">{t("ui.flow.loading")}</Text>
      </Group>
    );
  }

  if (isMissing) {
    return (
      <Alert color="red" role="alert" title={t("ui.flow.notFound")}>
        <Text>{t("ui.flow.notFoundDescription")}</Text>
      </Alert>
    );
  }

  if (!isError) return null;

  return (
    <Alert color="red" role="alert" title={t("ui.flow.loadFailed")}>
      <Stack align="flex-start" gap="xs">
        <Text>{t("ui.flow.loadFailedDescription")}</Text>
        <Button loading={isFetching} onClick={onRetry} variant="light">
          {t("ui.flow.retry")}
        </Button>
      </Stack>
    </Alert>
  );
}
