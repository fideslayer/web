import { Button, Code, Group, Stack, Text } from "@mantine/core";
import { useTranslation } from "../../i18n";
import type { WriteApproval, WriteDecision } from "../../agent/write-approval";

export function WriteApprovalAction({
  action,
  decision,
  pending,
  onChoose,
}: {
  action: WriteApproval["metadata"]["actionRequests"][number];
  decision?: WriteDecision;
  pending: boolean;
  onChoose: (decision: WriteDecision) => Promise<void>;
}) {
  const { t } = useTranslation();
  return (
    <Stack gap="xs">
      <Text
        fw={600}
        pos="sticky"
        top={0}
        bg="var(--fl-color-bg-subtle)"
        style={{ overflowWrap: "anywhere", zIndex: 1 }}
      >
        {action.name}
      </Text>
      {action.description && <Text size="sm">{action.description}</Text>}
      <Code
        c="var(--fl-color-text-default)"
        bg="var(--fl-color-bg-inset)"
        block
        style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}
      >
        {JSON.stringify(action.args, null, 2)}
      </Code>
      <Text size="sm">{t("agent.approval.scope")}</Text>
      <Group gap="xs">
        <Button
          size="xs"
          disabled={pending}
          variant={
            decision?.type === "approve" && !decision?.alwaysApprove
              ? "filled"
              : "outline"
          }
          aria-pressed={
            decision?.type === "approve" && !decision?.alwaysApprove
          }
          onClick={() => void onChoose({ type: "approve" })}
        >
          {t("agent.approval.once")}
        </Button>
        <Button
          size="xs"
          disabled={pending}
          variant={
            decision?.type === "approve" && decision?.alwaysApprove
              ? "filled"
              : "outline"
          }
          aria-pressed={
            decision?.type === "approve" && Boolean(decision?.alwaysApprove)
          }
          onClick={() =>
            void onChoose({ type: "approve", alwaysApprove: true })
          }
        >
          {t("agent.approval.always")}
        </Button>
        <Button
          size="xs"
          disabled={pending}
          variant={decision?.type === "reject" ? "filled" : "outline"}
          aria-pressed={decision?.type === "reject"}
          onClick={() => void onChoose({ type: "reject" })}
        >
          {t("agent.approval.cancel")}
        </Button>
      </Group>
    </Stack>
  );
}
