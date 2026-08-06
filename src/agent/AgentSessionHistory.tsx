import { History, Plus, RotateCcw, Trash2 } from "lucide-react";
import { useState } from "react";
import { useThreads } from "@copilotkit/react-core/v2";

/* eslint-disable i18next/no-literal-string */
type AgentSessionHistoryProps = {
  activeThreadId: string | null;
  onNewThread: () => void;
  onSelectThread: (threadId: string) => void;
};

function formatThreadDate(value?: string | Date) {
  if (!value) return "No recent activity";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "No recent activity";
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}

export function AgentSessionHistory({
  activeThreadId,
  onNewThread,
  onSelectThread,
}: AgentSessionHistoryProps) {
  const [isOpen, setIsOpen] = useState(false);
  const {
    threads,
    isLoading,
    error,
    listError,
    isMutating,
    startNewThread,
    refetchThreads,
    deleteThread,
  } = useThreads({ agentId: "default", includeArchived: false, limit: 20 });

  const handleNewThread = () => {
    startNewThread();
    onNewThread();
    setIsOpen(false);
  };

  const handleDeleteThread = async (threadId: string) => {
    await deleteThread(threadId);
    if (threadId === activeThreadId) onNewThread();
  };

  return (
    <section className="user-facing-agent-history" aria-label="Conversation history">
      <div className="user-facing-agent-history-toolbar">
        <button
          type="button"
          className="user-facing-agent-history-toggle"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((open) => !open)}
        >
          <History size={15} aria-hidden="true" />
          <span>History</span>
          <span className="user-facing-agent-history-count">{threads.length}</span>
        </button>
        <button type="button" className="user-facing-agent-new" onClick={handleNewThread}>
          <Plus size={14} aria-hidden="true" />
          <span>New chat</span>
        </button>
      </div>

      {isOpen && (
        <div className="user-facing-agent-history-panel">
          <div className="user-facing-agent-history-panel-header">
            <span>Previous conversations</span>
            <button
              type="button"
              className="user-facing-agent-history-icon-button"
              aria-label="Refresh conversation history"
              onClick={() => refetchThreads()}
              disabled={isLoading || isMutating}
            >
              <RotateCcw size={13} aria-hidden="true" />
            </button>
          </div>

          {Boolean(error || listError) && (
            <p className="user-facing-agent-history-message" role="alert">
              Conversation history is unavailable right now.
            </p>
          )}
          {isLoading && <p className="user-facing-agent-history-message">Loading conversations…</p>}
          {!isLoading && !error && !listError && threads.length === 0 && (
            <p className="user-facing-agent-history-message">Your saved conversations will appear here.</p>
          )}
          {!error && !listError && threads.length > 0 && (
            <ul className="user-facing-agent-history-list">
              {threads.map((thread) => (
                <li key={thread.id}>
                  <div className="user-facing-agent-history-item-row">
                    <button
                      type="button"
                      className="user-facing-agent-history-item"
                      aria-current={thread.id === activeThreadId ? "true" : undefined}
                      onClick={() => {
                        onSelectThread(thread.id);
                        setIsOpen(false);
                      }}
                    >
                      <span className="user-facing-agent-history-item-copy">
                        <strong>{thread.name || "Untitled conversation"}</strong>
                        <small>{formatThreadDate(thread.updatedAt ?? thread.createdAt)}</small>
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${thread.name || "conversation"}`}
                      className="user-facing-agent-history-delete"
                      onClick={(event) => {
                        event.stopPropagation();
                        void handleDeleteThread(thread.id);
                      }}
                    >
                      <Trash2 size={13} aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
/* eslint-enable i18next/no-literal-string */
