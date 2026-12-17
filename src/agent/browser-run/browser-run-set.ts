import { context } from "@opentelemetry/api";
import { createBrowserRun } from "./browser-run-receipt";
import type { BrowserDomScope } from "../browser-dom-scope";
import type { BrowserEmitter } from "../browser-telemetry";

type Identity = { runId: string; threadId: string };
/** Request IDs route callbacks; each server start owns immutable receipt state. */
export function createBrowserRuns(
  emit: BrowserEmitter,
  scope: BrowserDomScope,
  stallMs: number,
  receiptMs: number,
) {
  const retained = new Set<ReturnType<typeof createBrowserRun>>();
  const requests = new Map<
    string,
    {
      current: ReturnType<typeof createBrowserRun>;
      parent: ReturnType<typeof context.active>;
      started: boolean;
    }
  >();
  const retain = (run: ReturnType<typeof createBrowserRun>) => {
    retained.add(run);
    if (retained.size > 32) {
      const oldest = retained.values().next().value!;
      oldest.dispose();
      retained.delete(oldest);
    }
    return run;
  };
  return {
    initialize(input: Identity, submitted: boolean) {
      requests.get(input.runId)?.current.dispose();
      if (requests.size >= 32) {
        const oldest = requests.keys().next().value!;
        requests.get(oldest)?.current.dispose();
        requests.delete(oldest);
      }
      const parent = context.active();
      requests.set(input.runId, {
        current: retain(
          createBrowserRun(
            input,
            emit,
            stallMs,
            receiptMs,
            submitted,
            scope,
            parent,
          ),
        ),
        parent,
        started: false,
      });
    },
    start(input: Identity, event: Identity) {
      const request = requests.get(input.runId);
      if (!request) return;
      if (!request.started) {
        request.current.handoff();
        retained.delete(request.current);
      }
      request.current = retain(
        createBrowserRun(
          event,
          emit,
          stallMs,
          receiptMs,
          false,
          scope,
          request.parent,
          "started",
        ),
      );
      request.started = true;
    },
    get: (id: string) => requests.get(id)?.current,
    dispose() {
      for (const run of retained) run.dispose();
      retained.clear();
      requests.clear();
    },
  };
}
