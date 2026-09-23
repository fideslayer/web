import { useAgent, useCopilotKit } from "@copilotkit/react-core/v2";
import { useEffect, useRef, useState } from "react";
import { useAuthSession } from "../../auth/auth-session-context";
import { agentRuntimeUrl } from "../../agent/agentRuntime";
import {
  readDashboardPresentation,
  type DashboardPresentation,
} from "./dashboard-state";
import {
  dismissDashboardPresentation,
  fetchDashboardPresentation,
  showDashboardPresentation,
} from "./dashboard-presentation-client";

/** UI projection only. Durable visibility and acknowledgements live in the runtime. */
export function useSystemsPresentation(workspaceId: string | null | undefined) {
  const { agent, isReady } = useAgent({ agentId: "default" });
  const { copilotkit } = useCopilotKit();
  const userId = useAuthSession()?.userId;
  const threadId = agent.threadId;
  const scope = JSON.stringify([userId, threadId, workspaceId]);
  const currentScope = useRef(scope);
  const revision = useRef(0);
  const operationId = useRef(0);
  const dismissed = useRef(new Set<string>());
  const [view, setView] = useState<{
    scope: string;
    value: DashboardPresentation;
  }>({ scope, value: null });
  const [operation, setOperation] = useState<{
    scope: string;
    pending: boolean;
    failed: boolean;
  }>({ scope, pending: false, failed: false });
  currentScope.current = scope;
  const headers = copilotkit.headers ?? {};
  const latest = useRef({ agent, headers, threadId, workspaceId, scope });
  latest.current = { agent, headers, threadId, workspaceId, scope };
  useEffect(() => {
    let active = true;
    dismissed.current = new Set();
    revision.current += 1;
    operationId.current += 1;
    const publish = (value: DashboardPresentation) => {
      if (!active || currentScope.current !== scope) return;
      setView({
        scope,
        value:
          value &&
          value.workspaceId === workspaceId &&
          !dismissed.current.has(value.id)
            ? value
            : null,
      });
    };
    publish(readDashboardPresentation(agent.state));
    const subscription = agent.subscribe({
      onStateSnapshotEvent: ({ event }) => {
        revision.current += 1;
        publish(readDashboardPresentation(event.snapshot));
      },
    });
    const observed = revision.current;
    if (isReady && threadId)
      void fetchDashboardPresentation(
        agentRuntimeUrl,
        threadId,
        latest.current.headers,
      )
        .then((value) => {
          if (revision.current === observed) publish(value);
        })
        .catch(() => {
          /* Snapshot remains authoritative when a fresh thread has no record yet. */
        });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [agent, isReady, scope, threadId, workspaceId]);
  const presentation = view.scope === scope ? view.value : null;
  const close = async () => {
    if (!presentation || currentScope.current !== scope) return;
    const id = presentation.id;
    const observed = ++revision.current;
    const requestId = ++operationId.current;
    dismissed.current.add(id);
    setView({ scope, value: null });
    setOperation({ scope, pending: true, failed: false });
    try {
      await dismissDashboardPresentation(
        agentRuntimeUrl,
        threadId,
        id,
        headers,
      );
      if (currentScope.current === scope && operationId.current === requestId)
        setOperation({ scope, pending: false, failed: false });
    } catch {
      if (currentScope.current !== scope || operationId.current !== requestId)
        return;
      dismissed.current.delete(id);
      if (revision.current === observed)
        setView({ scope, value: presentation });
      setOperation({ scope, pending: false, failed: true });
    }
  };
  const show = async () => {
    if (
      !workspaceId ||
      !threadId ||
      agent.isRunning ||
      currentScope.current !== scope
    )
      return;
    const observed = ++revision.current;
    const requestId = ++operationId.current;
    setOperation({ scope, pending: true, failed: false });
    try {
      const value = await showDashboardPresentation(
        agentRuntimeUrl,
        threadId,
        workspaceId,
        headers,
      );
      if (currentScope.current !== scope || operationId.current !== requestId)
        return;
      if (revision.current === observed && value?.workspaceId === workspaceId)
        setView({ scope, value });
      setOperation({ scope, pending: false, failed: false });
    } catch {
      if (currentScope.current === scope && operationId.current === requestId)
        setOperation({ scope, pending: false, failed: true });
    }
  };
  return {
    presentation,
    close,
    show,
    pending: operation.scope === scope && operation.pending,
    failed: operation.scope === scope && operation.failed,
    canShow: isReady && Boolean(threadId && workspaceId) && !agent.isRunning,
  };
}
