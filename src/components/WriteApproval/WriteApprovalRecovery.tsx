import { Alert, Button, Stack, Text } from "@mantine/core";
import { useTranslation } from "../../i18n";

export function WriteApprovalRecovery({
  onReconnect,
  pending,
}: {
  onReconnect: () => void;
  pending: boolean;
}) {
  const { t } = useTranslation();
  return (
    <Alert color="red" role="alert">
      <Stack gap="xs">
        <Text>{t("agent.approval.error")}</Text>
        <Button loading={pending} onClick={onReconnect}>
          {t("agent.approval.restore")}
        </Button>
      </Stack>
    </Alert>
  );
}
