import { Alert, Button, Group, Paper, Stack, Text } from "@mantine/core";
import "./write-approval.css";
import { WriteApprovalAction } from "./WriteApprovalAction";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "../../i18n";
import type {
  WriteApproval as Approval,
  WriteDecision,
} from "../../agent/write-approval/write-approval";

export function WriteApproval({
  approval,
  onDecide,
}: {
  approval: Approval;
  onDecide: (decisions: WriteDecision[]) => Promise<void>;
}) {
  const { t } = useTranslation();
  const [decisions, setDecisions] = useState<(WriteDecision | undefined)[]>([]);
  const [pending, setPending] = useState(false);
  const [mixed, setMixed] = useState(false);
  const locked = useRef(false);
  const card = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() =>
      card.current?.scrollIntoView({ block: "end" }),
    );
    return () => cancelAnimationFrame(frame);
  }, []);
  const actions = approval.metadata.actionRequests;
  async function choose(index: number, decision: WriteDecision) {
    if (locked.current) return;
    const next = actions.map((_, position) =>
      position === index ? decision : decisions[position],
    );
    setDecisions(next);
    setMixed(false);
    if (!next.every((entry): entry is WriteDecision => entry !== undefined))
      return;
    if (
      next.some((entry) => entry.type === "reject") &&
      next.some((entry) => entry.type === "approve")
    ) {
      setMixed(true);
      return;
    }
    await submit(next);
  }
  async function submit(next: WriteDecision[]) {
    if (locked.current) return;
    setDecisions(next);
    setMixed(false);
    locked.current = true;
    setPending(true);
    await onDecide(next);
  }
  return (
    <Paper
      ref={card}
      data-write-approval
      className="write-approval-card"
      p="sm"
      role="region"
      aria-label={t("agent.approval.title")}
    >
      <Stack gap="sm">
        <Text fw={600}>{t("agent.approval.title")}</Text>
        {actions.map((action, index) => (
          <WriteApprovalAction
            key={`${approval.id}-${index}`}
            action={action}
            decision={decisions[index]}
            pending={pending}
            onChoose={(decision) => choose(index, decision)}
          />
        ))}
        <Text size="sm" role="status" className="write-approval-status">
          {t(pending ? "agent.approval.pending" : "agent.approval.reviewAll")}
        </Text>
        {mixed && (
          <Alert className="write-approval-mixed" role="alert">
            <Stack gap="xs">
              <Text>{t("agent.approval.batchCompatibility")}</Text>
              <Group gap="xs">
                <Button
                  disabled={pending}
                  onClick={() =>
                    void submit(
                      actions.map((_, index) =>
                        decisions[index]?.type === "approve"
                          ? decisions[index]
                          : { type: "approve" },
                      ),
                    )
                  }
                >
                  {t("agent.approval.approveAll")}
                </Button>
                <Button
                  disabled={pending}
                  variant="outline"
                  onClick={() =>
                    void submit(actions.map(() => ({ type: "reject" })))
                  }
                >
                  {t("agent.approval.cancelAll")}
                </Button>
              </Group>
            </Stack>
          </Alert>
        )}
      </Stack>
    </Paper>
  );
}
