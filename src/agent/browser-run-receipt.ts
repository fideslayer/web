import { context } from "@opentelemetry/api";
import { watchAssistantReceipt } from "./browser-dom-receipt";
import {
  bestEffort,
  opaqueId,
  type BrowserEmitter,
  type BrowserEvent,
} from "./browser-telemetry";

/** Keep each asynchronous stream's context, counters, and DOM receipt independent. */
export function createBrowserRun(
  run: { runId: string; threadId: string },
  emit: BrowserEmitter,
  stallMs: number,
  receiptMs: number,
  submitted: boolean,
) {
  let runId = opaqueId(run.runId),
    threadId = opaqueId(run.threadId);
  const parent = context.active(),
    start = performance.now(),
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
  const clean = () => {
    clearTimeout(timer);
    clearTimeout(receiptTimer);
    disconnect?.();
    ids.clear();
  };
  const arm = () => {
    clearTimeout(timer);
    timer = setTimeout(
      () =>
        bestEffort(() => {
          report("stalled");
          clean();
        }),
      stallMs,
    );
  };
  report("initialized");
  if (submitted) report("submitted");
  arm();
  return {
    started: (event: { runId: string; threadId: string }) => {
      // Replay may supply a server run ID different from the connect request's ID.
      runId = opaqueId(event.runId);
      threadId = opaqueId(event.threadId);
      report("started");
      arm();
    },
    content: (messageId?: string) => {
      if (terminal || disposed) return;
      count++;
      if (messageId && messageId.length <= 128 && ids.size < 128)
        ids.add(messageId);
      if (count === 1) report("first_content");
      if (!dom) {
        disconnect?.();
        disconnect = watchAssistantReceipt(ids, () => {
          if (dom || disposed) return;
          dom = true;
          report("dom_received");
          clearTimeout(receiptTimer);
          disconnect?.();
        });
      }
      arm();
    },
    finish: (event: BrowserEvent) => {
      if (terminal || disposed) return;
      terminal = true;
      clearTimeout(timer);
      report(event === "completed" && !count ? "empty" : event);
      if (!count || dom) clean();
      else
        receiptTimer = setTimeout(
          () =>
            bestEffort(() => {
              report("receipt_missing");
              clean();
            }),
          receiptMs,
        );
    },
    dispose: () => {
      if (disposed) return;
      disposed = true;
      if (!terminal) report("disposed");
      clean();
    },
  };
}
