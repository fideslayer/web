import { useCopilotChatConfiguration } from "@copilotkit/react-core/v2";
import { useEffect, useState, type ReactNode } from "react";

/** Persist only selection. The authenticated runtime owns history and grants. */
export function AgentThreadSelection({
  children,
  userId,
}: {
  children: ReactNode;
  userId?: string;
}) {
  const configuration = useCopilotChatConfiguration();
  const [restored, setRestored] = useState(false);
  const storageKey = userId
    ? `fideslayer:agent-thread:${encodeURIComponent(userId)}`
    : null;
  const threadId = configuration?.threadId;
  const setActiveThreadId = configuration?.setActiveThreadId;

  useEffect(() => {
    if (restored || !setActiveThreadId) return;
    try {
      const saved = storageKey ? localStorage.getItem(storageKey) : null;
      if (saved) setActiveThreadId(saved);
    } catch {
      // Disabled browser storage must not prevent an in-memory conversation.
    }
    setRestored(true);
  }, [restored, setActiveThreadId, storageKey]);

  useEffect(() => {
    if (!restored || !storageKey || !threadId) return;
    try {
      localStorage.setItem(storageKey, threadId);
    } catch {
      // Storage is optional; never replace native thread ownership with a cache.
    }
  }, [restored, storageKey, threadId]);

  // Restore before chat mounts: otherwise it can connect to a fresh SDK UUID.
  // Do not control the threadId prop: that disables native startNewThread().
  return restored ? children : null;
}
