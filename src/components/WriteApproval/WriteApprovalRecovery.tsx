import { Alert, Button, Stack, Text } from "@mantine/core";
import "./write-approval.css";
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
    <Alert className="write-approval-recovery" role="alert">
      <Stack gap="xs">
        <Text className="write-approval-error">
          {t("agent.approval.error")}
        </Text>
        <Button
          className="write-approval-restore"
          loading={pending}
          onClick={onReconnect}
        >
          {t("agent.approval.restore")}
        </Button>
      </Stack>
    </Alert>
  );
}
