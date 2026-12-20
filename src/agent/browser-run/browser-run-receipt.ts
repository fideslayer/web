import { context, type Context } from "@opentelemetry/api";
import { createDomBaseline } from "../browser-dom/browser-dom-baseline";
import type { BrowserDomScope } from "../browser-dom-scope";
import { watchAssistantReceipt } from "../browser-dom/browser-dom-receipt";
import {
  bestEffort,
  opaqueId,
  type BrowserEmitter,
  type BrowserEvent,
} from "../browser-telemetry";

/** Keep each asynchronous stream's context, counters, and DOM receipt independent. */
export function createBrowserRun(
  run: { runId: string; threadId: string },
  emit: BrowserEmitter,
  stallMs: number,
  receiptMs: number,
  submitted: boolean,
  scope: BrowserDomScope = { roots: new Set(), listeners: new Set() },
  parent: Context = context.active(),
  initialEvent: "initialized" | "started" = "initialized",
) {
  const runId = opaqueId(run.runId),
    threadId = opaqueId(run.threadId);
  const changed = createDomBaseline(scope.roots);
  const start = performance.now(),
    ids = new Set<string>();
  let count = 0,
    terminal = false,
    dom = false,
    disposed = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let receiptTimer: ReturnType<typeof setTimeout> | undefined;
  let disconnect: (() => void) | undefined;
  const report = (event: BrowserEvent) =>
    emit(
      event,
      {
        runId,
        threadId,
        duration_ms: Math.max(0, performance.now() - start),
        content_count: count,
      },
      parent,
    );
  const clean = (preserveIds = false) => {
    clearTimeout(timer);
    clearTimeout(receiptTimer);
    disconnect?.();
    disconnect = undefined;
    if (!preserveIds) ids.clear();
  };
  const arm = () => {
    clearTimeout(timer);
    timer = setTimeout(
      () =>
        bestEffort(() => {
          report("stalled");
          // A stall is nonterminal; retain only the capped IDs for recovery.
          clean(true);
        }),
      stallMs,
    );
  };
  const watch = () => {
    if (!dom) {
      disconnect?.();
      disconnect = watchAssistantReceipt(
        ids,
        () => {
          if (dom || disposed) return;
          dom = true;
          report("dom_received");
          clearTimeout(receiptTimer);
          disconnect?.();
        },
        scope,
        changed,
      );
    }
  };
  report(initialEvent);
  if (submitted) report("submitted");
  arm();
  return {
    handoff: () => {
      terminal = true;
      clean();
    },
    content: (messageId?: string) => {
      if (terminal || disposed) return;
      count++;
      if (
        messageId &&
        messageId.length <= 128 &&
        ids.size < 128 &&
        !ids.has(messageId)
      ) {
        changed.track(messageId);
        ids.add(messageId);
      }
      if (count === 1) report("first_content");
      watch();
      arm();
    },
    finish: (event: BrowserEvent) => {
      if (terminal || disposed) return;
      terminal = true;
      clearTimeout(timer);
      report(event === "completed" && !count ? "empty" : event);
      if (!count || dom) clean();
      else {
        if (!disconnect) watch();
        receiptTimer = setTimeout(
          () =>
            bestEffort(() => {
              report("receipt_missing");
              clean();
            }),
          receiptMs,
        );
      }
    },
    dispose: () => {
      if (disposed) return;
      disposed = true;
      if (!terminal) report("disposed");
      clean();
    },
  };
}
