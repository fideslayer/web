import { metrics, trace } from "@opentelemetry/api";

// Pages ask for data while the workspace list still loads. One shared deadline bounds every waiting call.
const WORKSPACE_WAIT_MS = 10_000;

const tracer = trace.getTracer("fideslayer-registry");
const workspaceWaitTimeouts = metrics
  .getMeter("fideslayer-registry")
  .createCounter("registry.workspace_wait.timeouts", {
    description: "Registry calls that gave up waiting for a workspace",
  });

// Each waiting call registers one resume function. A single deadline timer serves all of them.
const waiters = new Set<() => void>();
let deadline: ReturnType<typeof setTimeout> | null = null;
// Set when the shared deadline passes. Later calls then fail at once until the wait is cleared.
let expired = false;

export function workspaceWaitExpired(): boolean {
  return expired;
}

/** Ends every wait and clears an earlier expiry. Called when the user, the workspace, or the list state changes. */
export function clearWorkspaceWait(): void {
  expired = false;
  endWorkspaceWait();
}

function endWorkspaceWait(): void {
  if (deadline) {
    clearTimeout(deadline);
    deadline = null;
  }
  const resumes = [...waiters];
  waiters.clear();
  for (const resume of resumes) resume();
}

function onWaitDeadline(): void {
  deadline = null;
  expired = true;
  workspaceWaitTimeouts.add(1);
  tracer.startSpan("registry.workspace_wait_timeout").end();
  endWorkspaceWait();
}

function abortError(reason: unknown): unknown {
  return (
    reason ?? new DOMException("The registry call was aborted.", "AbortError")
  );
}

/**
 * Waits until a change ends the wait or the shared deadline passes.
 * @param signal The caller's signal. When it aborts, the call stops waiting and holds no timer.
 * @returns A promise that resolves when the wait ends and rejects when the signal aborts.
 */
function waitForWorkspaceChange(signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) return Promise.reject(abortError(signal.reason));
  return new Promise<void>((resolve, reject) => {
    const resume = (): void => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    };
    const onAbort = (): void => {
      waiters.delete(resume);
      if (waiters.size === 0 && deadline) {
        clearTimeout(deadline);
        deadline = null;
      }
      reject(abortError(signal?.reason));
    };
    waiters.add(resume);
    signal?.addEventListener("abort", onAbort, { once: true });
    deadline ??= setTimeout(onWaitDeadline, WORKSPACE_WAIT_MS);
  });
}

/**
 * Waits for as long as shouldWait returns true, re-checking after each change or the deadline.
 * @param shouldWait Returns true while the caller still needs a workspace.
 * @param signal The caller's signal, passed to each wait.
 */
export async function waitWhile(
  shouldWait: () => boolean,
  signal?: AbortSignal,
): Promise<void> {
  while (shouldWait()) await waitForWorkspaceChange(signal);
}
