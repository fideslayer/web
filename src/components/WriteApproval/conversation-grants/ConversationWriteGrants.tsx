import { useAgent, useCopilotKit } from "@copilotkit/react-core/v2";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { z } from "zod";
import { Alert, Button, Text } from "@mantine/core";
import { ConversationWriteGrantsView } from "./ConversationWriteGrantsView";
import { useTranslation } from "../../../i18n";
import { agentRuntimeUrl } from "../../../agent/agentRuntime";
import {
  fetchWriteGrants,
  writeGrantsSchema,
} from "../../../agent/write-approval/write-approval";

export function ConversationWriteGrants() {
  const { agent } = useAgent();
  const { copilotkit } = useCopilotKit();
  const { t } = useTranslation();
  const threadId = agent.threadId;
  const headers = copilotkit.headers ?? {};
  const grants = useQuery({
    queryKey: ["conversation-write-approvals", threadId],
    queryFn: ({ signal }) =>
      fetchWriteGrants(agentRuntimeUrl, threadId, headers, "GET", signal),
    enabled: Boolean(threadId),
    retry: false,
    staleTime: 0,
  });
  const { refetch } = grants;
  useEffect(() => {
    const subscription = agent.subscribe({
      onStateSnapshotEvent: ({ event }) => {
        if (
          z
            .object({ writeApproval: writeGrantsSchema })
            .safeParse(event.snapshot).success
        )
          void refetch();
      },
      onRunFinalized: () => {
        void refetch();
      },
    });
    return () => subscription.unsubscribe();
  }, [agent, refetch, threadId]);
  const revoke = useMutation({
    mutationFn: () =>
      fetchWriteGrants(agentRuntimeUrl, threadId, headers, "DELETE"),
    // Read back server truth; never claim a locally selected Always choice is a grant.
    onSuccess: async () => {
      await refetch();
    },
  });
  if (grants.isPending)
    return (
      <Text size="sm" role="status">
        {t("agent.approval.loadingGrants")}
      </Text>
    );
  if (grants.isError)
    return (
      <Alert color="red">
        <Text>{t("agent.approval.grantsError")}</Text>
        <Button variant="subtle" onClick={() => void refetch()}>
          {t("agent.approval.retry")}
        </Button>
      </Alert>
    );
  return (
    <ConversationWriteGrantsView
      tools={grants.data.alwaysApprovedTools}
      pending={revoke.isPending}
      disabled={grants.isFetching}
      error={revoke.isError}
      onRevoke={() => revoke.mutate()}
    />
  );
}
