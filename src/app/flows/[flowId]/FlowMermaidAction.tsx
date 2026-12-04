import { useAgent } from "@copilotkit/react-core/v2";
import { Button, Modal, Stack, Text } from "@mantine/core";
import { useState } from "react";
import { useAppSelector } from "../../hooks";
import { selectAgentRuntimeAvailable } from "../../../features/agent/agent-selectors";
import { useWorkspaceContext } from "../../../auth/workspace-context";
import { screenshotMode } from "../../../env";
import { useTranslation } from "../../../i18n";
import { FlowMermaidSession } from "./FlowMermaidSession";
import { useAgentFlowRefresh } from "./use-agent-flow-refresh";

export function FlowMermaidAction({ flowId }: { flowId: string }) {
  const available = useAppSelector(selectAgentRuntimeAvailable);
  const { selectedWorkspaceId } = useWorkspaceContext();
  const { t } = useTranslation();
  return available && !screenshotMode && selectedWorkspaceId ? (
    <ConnectedFlowMermaidAction
      key={`${selectedWorkspaceId}:${flowId}`}
      flowId={flowId}
      workspaceId={selectedWorkspaceId}
    />
  ) : (
    <Stack gap="xs">
      <Button disabled>{t("ui.flow.generateMermaid")}</Button>
      <Text size="sm">{t("ui.flow.mermaidUnavailable")}</Text>
    </Stack>
  );
}

function ConnectedFlowMermaidAction({
  flowId,
  workspaceId,
}: {
  flowId: string;
  workspaceId: string;
}) {
  const { t } = useTranslation();
  const [opened, setOpened] = useState(false);
  const [requestId, setRequestId] = useState<string>();
  const { agent, isReady } = useAgent({ agentId: "default" });
  useAgentFlowRefresh(flowId);
  return (
    <>
      <Button
        type="button"
        disabled={
          !isReady ||
          (!requestId &&
            (agent.isRunning || agent.pendingInterrupts.length > 0))
        }
        onClick={() => {
          if (!isReady) return;
          if (!agent.isRunning && agent.pendingInterrupts.length === 0)
            setRequestId(crypto.randomUUID());
          setOpened(true);
        }}
      >
        {t("ui.flow.generateMermaid")}
      </Button>
      <Modal
        opened={opened}
        onClose={() => setOpened(false)}
        title={t("ui.flow.generateMermaid")}
        closeButtonProps={{ "aria-label": t("wf.settings.close") }}
        size="lg"
        keepMounted
      >
        {requestId ? (
          <FlowMermaidSession
            key={requestId}
            flowId={flowId}
            workspaceId={workspaceId}
          />
        ) : null}
      </Modal>
    </>
  );
}
