import { Alert, Button, Group, Stack, Text } from "@mantine/core";
import { useTranslation } from "../../../i18n";

export function ConversationWriteGrantsView({
  tools,
  pending,
  disabled,
  error,
  onRevoke,
}: {
  tools: string[];
  pending: boolean;
  disabled: boolean;
  error: boolean;
  onRevoke: () => void;
}) {
  const { t } = useTranslation();
  return (
    <Stack
      className="conversation-write-grants"
      gap="xs"
      p="xs"
      style={{ flexShrink: 0, overflowWrap: "anywhere" }}
    >
      <Text size="sm">
        {t("agent.approval.grants")}
        {": "}
        {tools.length ? tools.join(", ") : t("agent.approval.noGrants")}
      </Text>
      {error && (
        <Alert color="red" role="alert">
          {t("agent.approval.grantsError")}
        </Alert>
      )}
      {tools.length > 0 && (
        <Group>
          <Button
            size="xs"
            variant="outline"
            loading={pending}
            disabled={disabled}
            onClick={onRevoke}
          >
            {t("agent.approval.revoke")}
          </Button>
        </Group>
      )}
    </Stack>
  );
}
