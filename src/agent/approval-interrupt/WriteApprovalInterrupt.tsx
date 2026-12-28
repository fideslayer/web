import {
  useAgent,
  useCopilotKit,
  useInterrupt,
} from "@copilotkit/react-core/v2";
import { useEffect, useRef, useState } from "react";
import { Stack } from "@mantine/core";
import { WriteApproval } from "../../components/WriteApproval/WriteApproval";
import { WriteApprovalRecovery } from "../../components/WriteApproval/WriteApprovalRecovery";
import { writeApprovalSchema } from "../write-approval/write-approval";

export function WriteApprovalInterrupt({
  inline = false,
}: {
  inline?: boolean;
}) {
  const { agent } = useAgent();
  const { copilotkit } = useCopilotKit();
  const [failed, setFailed] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const submitting = useRef(false);
  useEffect(() => {
    const subscription = agent.subscribe({
      onRunFailed: () => {
        if (submitting.current) setFailed(true);
      },
      onRunErrorEvent: () => {
        if (submitting.current) setFailed(true);
      },
    });
    return () => subscription.unsubscribe();
  }, [agent]);
  const approval = useInterrupt({
    renderInChat: !inline,
    render: ({ interrupts, resolve, cancel }) => (
      <Stack gap="sm">
        {interrupts.map((interrupt) => {
          const parsed = writeApprovalSchema.safeParse(interrupt);
          if (!parsed.success) return null;
          return (
            <WriteApproval
              key={interrupt.id}
              approval={parsed.data}
              onDecide={async (decisions) => {
                setFailed(false);
                submitting.current = true;
                try {
                  if (decisions.every((decision) => decision.type === "reject"))
                    await cancel(interrupt.id);
                  else await resolve({ decisions }, interrupt.id);
                } catch {
                  // SDK clears pending on failure. Restore from the server, never replay a possibly committed write.
                  setFailed(true);
                } finally {
                  submitting.current = false;
                }
              }}
            />
          );
        })}
      </Stack>
    ),
  });
  async function restore() {
    if (restoring || agent.isRunning) return;
    setRestoring(true);
    setFailed(false);
    submitting.current = true;
    try {
      // AG-UI 0.0.57 guards connect with stale local interrupts after a failed
      // resume. Clear only transport state before a read-only reconnect; the
      // server re-emits outstanding approvals. Never resend the decision.
      agent.pendingInterrupts = [];
      await copilotkit.connectAgent({ agent });
    } catch {
      setFailed(true);
    } finally {
      submitting.current = false;
      setRestoring(false);
    }
  }
  return failed ? (
    <WriteApprovalRecovery
      pending={restoring}
      onReconnect={() => void restore()}
    />
  ) : inline ? (
    <>{approval}</>
  ) : null;
}
