import { Alert, Button, Group, Stack, Text } from "@mantine/core";
import { useTranslation } from "../../i18n";

export function ReportDeleteConfirmation({
  error,
  isPending,
  name,
  onCancel,
  onConfirm,
}: {
  error: string | null;
  isPending: boolean;
  name: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const { t } = useTranslation();

  return (
    <Alert color="red" role="alert">
      <Stack align="flex-start" gap="xs">
        <Text>{t("ui.workspaceReports.deleteConfirmation", { name })}</Text>
        {error ? <Text>{error}</Text> : null}
        <Group>
          <Button disabled={isPending} onClick={onCancel} variant="default">
            {t("ui.workspaceReports.cancel")}
          </Button>
          <Button color="red" loading={isPending} onClick={onConfirm}>
            {t("ui.workspaceReports.confirmDelete")}
          </Button>
        </Group>
      </Stack>
    </Alert>
  );
}
