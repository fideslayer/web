import { isSpanContextValid, SpanStatusCode, trace } from "@opentelemetry/api";

// Pages ask for data while the workspace list still loads. Waiting avoids the query retry backoff.
const WORKSPACE_WAIT_MS = 10_000;
// The browser trace exporter keeps this name, so dashboards can count the timeouts.
export const WORKSPACE_WAIT_TIMEOUT_SPAN = "registry.workspace_wait_timeout";
const waiters = new Set<(timedOut: boolean) => void>();
// True when no workspace can arrive: the list is empty or failed.
let unavailable = false;

export class RegistryAccessError extends Error {
  readonly kind: "noWorkspace" | "workspaceWaitTimeout";

  constructor(kind: RegistryAccessError["kind"], message: string) {
    super(message);
    this.name = "RegistryAccessError";
    this.kind = kind;
  }
}

export function noWorkspaceError(): RegistryAccessError {
  return new RegistryAccessError(
    "noWorkspace",
    "Select a workspace before using its registry.",
  );
}

export function endWorkspaceWait(): void {
  for (const resume of waiters) resume(false);
}

export function setRegistryWorkspaceUnavailable(value: boolean): void {
  unavailable = value;
  if (value) endWorkspaceWait();
}

function timeoutError(): RegistryAccessError {
  const span = trace
    .getTracer("fideslayer-web")
    .startSpan(WORKSPACE_WAIT_TIMEOUT_SPAN);
  span.setStatus({ code: SpanStatusCode.ERROR });
  span.end();
  // Without a tracer the ID is all zeros, so it is left out.
  const context = span.spanContext();
  const code = isSpanContextValid(context)
    ? ` Trace code: ${context.traceId}`
    : "";
  const error = new RegistryAccessError(
    "workspaceWaitTimeout",
    `We could not load your workspaces in time. Reload the page.${code}`,
  );
  console.warn(error.message);
  return error;
}

// Resolves when the wait ends. Rejects when the workspace list is still loading after the time limit.
export function waitForWorkspace(): Promise<void> {
  if (unavailable) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const resume = (timedOut: boolean) => {
      clearTimeout(timeout);
      waiters.delete(resume);
      if (timedOut) reject(timeoutError());
      else resolve();
    };
    const timeout = setTimeout(resume, WORKSPACE_WAIT_MS, true);
    waiters.add(resume);
  });
}

// A timed-out wait already took the full time limit, so a retry only makes the person wait again.
export function retryQuery(failureCount: number, error: unknown): boolean {
  const timedOut =
    error instanceof RegistryAccessError &&
    error.kind === "workspaceWaitTimeout";
  return failureCount < 2 && !timedOut;
}
