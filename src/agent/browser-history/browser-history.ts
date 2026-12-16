import {
  bestEffort,
  opaqueId,
  type BrowserEmitter,
} from "../browser-telemetry";

const key = "fideslayer.agent.observed-count.v1";

/** A single tab-local, own-thread count. No account identifiers or message content. */
function observeHistory(
  thread: string,
  emit: BrowserEmitter,
  storage?: Storage,
  currentCount?: number,
) {
  const threadId = opaqueId(thread);
  let expected: number | undefined;
  let loaded = false;
  bestEffort(() => {
    const saved: unknown = JSON.parse(storage?.getItem(key) ?? "null");
    if (
      threadId &&
      saved &&
      typeof saved === "object" &&
      "threadId" in saved &&
      opaqueId(saved.threadId) &&
      "count" in saved &&
      typeof saved.count === "number" &&
      Number.isSafeInteger(saved.count) &&
      saved.count >= 0
    ) {
      if (saved.threadId === threadId) expected = saved.count;
      else if (saved.count > 0)
        emit("history_replaced", {
          threadId,
          previousThreadId: opaqueId(saved.threadId),
          previous_count: saved.count,
          message_count: currentCount,
        });
    }
  });
  const report = (count: number) => {
    if (loaded) return;
    loaded = true;
    emit(
      expected === undefined
        ? "history_expected_unknown"
        : count < expected
          ? "history_mismatch"
          : "history_loaded",
      { threadId, message_count: count, expected_count: expected },
    );
  };
  return {
    loaded: report,
    missing: () => {
      if (!loaded) {
        loaded = true;
        emit(
          expected === undefined
            ? "history_expected_unknown"
            : "history_missing",
          { threadId, expected_count: expected },
        );
      }
    },
    remember: (count: number) =>
      bestEffort(() => {
        if (threadId && Number.isSafeInteger(count) && count >= 0)
          storage?.setItem(key, JSON.stringify({ threadId, count }));
      }),
  };
}

/** Keep thread changes and their timeout cleanup independent, with bounded memory. */
export function createHistoryObservers(
  emit: BrowserEmitter,
  storage: Storage | undefined,
  timeout: number,
) {
  const entries = new Map<
    string,
    {
      history: ReturnType<typeof observeHistory>;
      timer: ReturnType<typeof setTimeout>;
    }
  >();
  return {
    forThread: (thread: string, currentCount?: number) => {
      const id = opaqueId(thread) ?? "unknown";
      const existing = entries.get(id);
      if (existing) return existing.history;
      if (entries.size >= 32) {
        const oldest = entries.keys().next().value;
        if (oldest) {
          clearTimeout(entries.get(oldest)?.timer);
          entries.delete(oldest);
        }
      }
      const history = observeHistory(thread, emit, storage, currentCount);
      const timer = setTimeout(
        () => bestEffort(() => history.missing()),
        timeout,
      );
      entries.set(id, { history, timer });
      return history;
    },
    dispose: () => {
      for (const entry of entries.values()) clearTimeout(entry.timer);
      entries.clear();
    },
  };
}
