import { Alert, Button, Group, Loader, Stack, Text } from "@mantine/core";
import { useTranslation } from "../../../../i18n";

type SystemAccessFeedbackProperties = {
  error: string | null;
  isLoading: boolean;
  isQueryError: boolean;
  isRefetching: boolean;
  onRetry: () => void;
  status: string | null;
};

export function SystemAccessFeedback({
  error,
  isLoading,
  isQueryError,
  isRefetching,
  onRetry,
  status,
}: SystemAccessFeedbackProperties) {
  const { t } = useTranslation();
  return (
    <>
      {isLoading ? (
        <Group aria-live="polite" gap="xs">
          <Loader size="sm" />
          <Text c="dimmed">{t("ui.system.accessLoading")}</Text>
        </Group>
      ) : null}
      {isQueryError ? (
        <Alert color="red" role="alert" title={t("ui.system.accessLoadError")}>
          <Stack align="flex-start" gap="xs">
            <Text>{t("ui.system.accessLoadErrorDescription")}</Text>
            <Button loading={isRefetching} onClick={onRetry} variant="light">
              {t("ui.system.retry")}
            </Button>
          </Stack>
        </Alert>
      ) : null}
      {error ? (
        <Alert color="red" role="alert">
          {error}
        </Alert>
      ) : null}
      {status ? (
        <Alert color="green" role="status">
          {status}
        </Alert>
      ) : null}
    </>
  );
}
