import type { useAgent } from "@copilotkit/react-core/v2";
import { createHistoryObservers } from "./browser-history";
import { createBrowserRun } from "./browser-run-receipt";
import {
  bestEffort,
  emitBrowserReceipt,
  type BrowserEmitter,
} from "./browser-telemetry";

type Agent = ReturnType<typeof useAgent>["agent"];
const wasAborted = (value: Agent) =>
  "abortController" in value &&
  value.abortController instanceof AbortController &&
  value.abortController.signal.aborted;

type Subscriber = Parameters<Agent["subscribe"]>[0];
/** Subscribe to the installed AG-UI lifecycle without wrapping fetch or modifying SDK state. */
export function subscribeBrowserObservability(
  agent: Agent,
  options: {
    emit?: BrowserEmitter;
    storage?: Storage;
    stallMs?: number;
    receiptMs?: number;
  } = {},
): () => void {
  const emit: BrowserEmitter = (...args) =>
    bestEffort(() => (options.emit ?? emitBrowserReceipt)(...args));
  let storage = options.storage;
  bestEffort(() => {
    storage ??= globalThis.sessionStorage;
  });
  const histories = createHistoryObservers(
    emit,
    storage,
    options.receiptMs ?? 10_000,
  );
  histories.forThread(agent.threadId, agent.messages.length);
  const runs = new Map<string, ReturnType<typeof createBrowserRun>>();
  let pendingSubmission = false;
  let disposed = false;
  const subscriber: Subscriber = {
    onNewMessage: ({ message, input }) => {
      if (!input && message.role === "user") pendingSubmission = true;
    },
    onRunInitialized: ({ input }) => {
      histories.forThread(input.threadId, input.messages.length);
      if (runs.size >= 32) {
        const oldest = runs.keys().next().value;
        if (oldest) {
          runs.get(oldest)?.dispose();
          runs.delete(oldest);
        }
      }
      runs.get(input.runId)?.dispose();
      runs.set(
        input.runId,
        createBrowserRun(
          input,
          emit,
          options.stallMs ?? 60_000,
          options.receiptMs ?? 10_000,
          pendingSubmission,
        ),
      );
      pendingSubmission = false;
    },
    onRunStartedEvent: ({ input, event }) => {
      runs.get(input.runId)?.started(event);
    },
    onTextMessageContentEvent: ({ input, event }) => {
      if (event.delta.length) runs.get(input.runId)?.content(event.messageId);
    },
    onToolCallStartEvent: ({ input, event }) =>
      runs.get(input.runId)?.content(event.parentMessageId),
    onRunFinishedEvent: ({ input, outcome, messages }) => {
      runs
        .get(input.runId)
        ?.finish(outcome === "interrupt" ? "interrupted" : "completed");
      histories.forThread(input.threadId).remember(messages.length);
    },
    onRunErrorEvent: ({ input, agent: runningAgent }) =>
      runs
        .get(input.runId)
        ?.finish(wasAborted(runningAgent) ? "aborted" : "failed"),
    onRunFailed: ({ input, error, agent: runningAgent }) =>
      runs
        .get(input.runId)
        ?.finish(
          wasAborted(runningAgent) || error.name === "AbortError"
            ? "aborted"
            : "failed",
        ),
    onRunFinalized: ({ input, agent: runningAgent }) =>
      runs
        .get(input.runId)
        ?.finish(wasAborted(runningAgent) ? "aborted" : "finalized_unknown"),
    onMessagesSnapshotEvent: ({ input, event }) => {
      histories.forThread(input.threadId).loaded(event.messages.length);
    },
  };
  const guard = (callback: () => unknown) => {
    if (!disposed)
      bestEffort(() => {
        callback();
      });
  };
  let subscription: ReturnType<Agent["subscribe"]>;
  try {
    subscription = agent.subscribe({
      onNewMessage: (params) => guard(() => subscriber.onNewMessage?.(params)),
      onRunInitialized: (params) =>
        guard(() => subscriber.onRunInitialized?.(params)),
      onRunStartedEvent: (params) =>
        guard(() => subscriber.onRunStartedEvent?.(params)),
      onTextMessageContentEvent: (params) =>
        guard(() => subscriber.onTextMessageContentEvent?.(params)),
      onToolCallStartEvent: (params) =>
        guard(() => subscriber.onToolCallStartEvent?.(params)),
      onRunFinishedEvent: (params) =>
        guard(() => subscriber.onRunFinishedEvent?.(params)),
      onRunErrorEvent: (params) =>
        guard(() => subscriber.onRunErrorEvent?.(params)),
      onRunFailed: (params) => guard(() => subscriber.onRunFailed?.(params)),
      onRunFinalized: (params) =>
        guard(() => subscriber.onRunFinalized?.(params)),
      onMessagesSnapshotEvent: (params) =>
        guard(() => subscriber.onMessagesSnapshotEvent?.(params)),
    });
  } catch {
    histories.dispose();
    return () => {};
  }
  return () => {
    disposed = true;
    bestEffort(() => subscription.unsubscribe());
    histories.dispose();
    for (const run of runs.values()) bestEffort(run.dispose);
    runs.clear();
  };
}
