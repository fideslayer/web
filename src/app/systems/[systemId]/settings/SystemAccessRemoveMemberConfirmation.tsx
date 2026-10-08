import { Alert, Button, Group, Modal, Stack, Text, Title } from "@mantine/core";
import { useState } from "react";
import { useTranslation } from "../../../../i18n";

type SystemAccessRemoveMemberConfirmationProperties = {
  isPending: boolean;
  onCancel: () => void;
  onConfirm: (userId: string) => Promise<void>;
  userId: string | null;
};

export function SystemAccessRemoveMemberConfirmation({
  isPending,
  onCancel,
  onConfirm,
  userId,
}: SystemAccessRemoveMemberConfirmationProperties) {
  const { t } = useTranslation();
  const [error, setError] = useState<string | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const isBusy = isPending || isConfirming;

  function close() {
    if (!isBusy) {
      setError(null);
      onCancel();
    }
  }

  async function confirm() {
    if (isBusy || !userId) return;
    setError(null);
    setIsConfirming(true);
    try {
      await onConfirm(userId);
      onCancel();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : t("ui.system.accessRemoveError"),
      );
    } finally {
      setIsConfirming(false);
    }
  }

  return (
    <Modal
      centered
      withCloseButton={false}
      closeOnClickOutside={!isBusy}
      closeOnEscape={!isBusy}
      onClose={close}
      opened={Boolean(userId)}
      title={<Title order={3}>{t("ui.system.accessRemoveModalTitle")}</Title>}
    >
      <Stack align="flex-start" gap="sm">
        <Text style={{ overflowWrap: "anywhere" }}>
          {t("ui.system.accessRemoveModalDescription", {
            userId: userId ?? "",
          })}
        </Text>
        {error ? (
          <Alert color="red" role="alert">
            {error}
          </Alert>
        ) : null}
        <Group justify="flex-end" w="100%" wrap="wrap">
          <Button
            data-autofocus
            disabled={isBusy}
            onClick={close}
            variant="default"
          >
            {t("ui.system.accessRemoveCancel")}
          </Button>
          <Button color="red" loading={isBusy} onClick={() => void confirm()}>
            {t("ui.system.accessRemoveConfirm")}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
