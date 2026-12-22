import { useAgent, useCopilotKit } from "@copilotkit/react-core/v2";
import { Alert, Button, Stack, Text } from "@mantine/core";
import { useEffect, useRef, useState } from "react";
import { WriteApprovalInterrupt } from "../../../../agent/approval-interrupt/WriteApprovalInterrupt";
import { useTranslation } from "../../../../i18n";
import { flowMermaidRequest } from "./flow-mermaid-request";

/** The existing product runtime and approval UI own generation and authorized writes. */
export function FlowMermaidSession({
  flowId,
  workspaceId,
}: {
  flowId: string;
  workspaceId: string;
}) {
  const { agent, isReady } = useAgent({ agentId: "default" });
  const { copilotkit } = useCopilotKit();
  const { t } = useTranslation();
  const sent = useRef<string>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (
      !isReady ||
      sent.current ||
      agent.isRunning ||
      agent.pendingInterrupts.length
    )
      return;
    sent.current = crypto.randomUUID();
    agent.addMessage({
      id: sent.current,
      role: "user",
      content: flowMermaidRequest(flowId, workspaceId),
    });
    void copilotkit.runAgent({ agent }).catch(() => setFailed(true));
  }, [agent, isReady, copilotkit, flowId, workspaceId]);
  useEffect(() => {
    const subscription = agent.subscribe({
      onRunFailed: () => setFailed(true),
      onRunErrorEvent: () => setFailed(true),
    });
    return () => subscription.unsubscribe();
  }, [agent]);
  const requestIndex = agent.messages.findIndex(
    (message) => message.id === sent.current,
  );
  const responses =
    requestIndex < 0
      ? []
      : agent.messages
          .slice(requestIndex + 1)
          .filter(
            (message) =>
              message.role === "assistant" &&
              typeof message.content === "string",
          );
  return (
    <Stack>
      <Text role="status">
        {t(
          agent.isRunning || !isReady
            ? "ui.flow.generatingMermaid"
            : "ui.flow.mermaidReview",
        )}
      </Text>
      {failed ? (
        <Alert color="red" role="alert">
          {t("ui.flow.mermaidFailed")}
        </Alert>
      ) : null}
      <WriteApprovalInterrupt inline />
      {responses.map((message) => (
        <Text key={message.id} style={{ whiteSpace: "pre-wrap" }}>
          {typeof message.content === "string" ? message.content : null}
        </Text>
      ))}
      {failed ? (
        <Button
          variant="default"
          disabled={agent.isRunning}
          onClick={() => {
            setFailed(false);
            void copilotkit
              .connectAgent({ agent })
              .catch(() => setFailed(true));
          }}
        >
          {t("ui.flow.mermaidReconnect")}
        </Button>
      ) : null}
    </Stack>
  );
}
