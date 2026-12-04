import { Alert, Button, Group, Modal, Stack, Text, Title } from "@mantine/core";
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
    <Modal
      centered
      closeOnClickOutside={!isPending}
      closeOnEscape={!isPending}
      onClose={onCancel}
      opened
      title={<Title order={3}>{t("ui.workspaceReports.delete")}</Title>}
    >
      <Stack align="flex-start" gap="xs">
        <Text>{t("ui.workspaceReports.deleteConfirmation", { name })}</Text>
        {error ? (
          <Alert color="red" role="alert">
            {error}
          </Alert>
        ) : null}
        <Group justify="flex-end" w="100%">
          <Button disabled={isPending} onClick={onCancel} variant="default">
            {t("ui.workspaceReports.cancel")}
          </Button>
          <Button color="red" loading={isPending} onClick={onConfirm}>
            {t("ui.workspaceReports.confirmDelete")}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
