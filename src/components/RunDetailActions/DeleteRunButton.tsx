import { Alert, Button, Group, Modal, Stack, Text, Title } from "@mantine/core";
import { useState } from "react";
import type { Run } from "../../api";
import { useDeleteRunMutation } from "../../app/queries/runDetails";
import { useTranslation } from "../../i18n";

type DeleteRunButtonProperties = {
  onDeleted: () => void;
  run: Run;
};

export function DeleteRunButton({ onDeleted, run }: DeleteRunButtonProperties) {
  const { t } = useTranslation();
  const [opened, setOpened] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const deleteRun = useDeleteRunMutation();

  if (run.status === "running" || run.status === "initializing") return null;

  const close = () => {
    if (deleteRun.isPending) return;
    setError(null);
    setOpened(false);
  };
  const confirmDelete = async () => {
    setError(null);
    try {
      await deleteRun.mutateAsync(run.id);
      setOpened(false);
      onDeleted();
    } catch (caughtError) {
      setError(String(caughtError));
    }
  };

  return (
    <>
      <Button
        color="red.9"
        disabled={deleteRun.isPending}
        onClick={() => {
          setOpened(true);
        }}
      >
        {t("ui.runs.delete")}
      </Button>
      <Modal
        centered
        closeOnClickOutside={!deleteRun.isPending}
        closeOnEscape={!deleteRun.isPending}
        onClose={close}
        opened={opened}
        title={<Title order={3}>{t("ui.runs.delete")}</Title>}
      >
        <Stack align="flex-start" gap="xs">
          <Text>{t("ui.runs.deleteConfirm")}</Text>
          {error ? (
            <Alert color="red" role="alert">
              {error}
            </Alert>
          ) : null}
          <Group justify="flex-end" w="100%">
            <Button
              disabled={deleteRun.isPending}
              onClick={close}
              variant="default"
            >
              {t("ui.runs.cancelDelete")}
            </Button>
            <Button
              color="red"
              loading={deleteRun.isPending}
              onClick={() => void confirmDelete()}
            >
              {t("ui.runs.confirmDelete")}
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
