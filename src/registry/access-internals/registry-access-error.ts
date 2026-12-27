import { SpanStatusCode, type Span } from "@opentelemetry/api";

// Every failure of registry access carries one of these codes. The code is the only thing telemetry records,
// and the message for each code is the one place where user-facing wording for these failures lives.
export type RegistryAccessErrorCode =
  | "no-workspace"
  | "workspace-wait-timeout"
  | "workspace-list-unauthorized"
  | "sign-in-required"
  | "token-workspace-mismatch"
  | "token-lifetime-invalid"
  | "registry-url-invalid";

const registryAccessMessages: Record<RegistryAccessErrorCode, string> = {
  "no-workspace": "Select a workspace before using its registry.",
  "workspace-wait-timeout": "Select a workspace before using its registry.",
  "workspace-list-unauthorized": "Sign in again to load your workspaces.",
  "sign-in-required": "Sign in to use this workspace.",
  "token-workspace-mismatch":
    "Registry access was issued for another workspace.",
  "token-lifetime-invalid":
    "Registry access was issued with an invalid lifetime.",
  "registry-url-invalid":
    "Registry access was issued for an invalid registry URL.",
};

export class RegistryAccessError extends Error {
  readonly code: RegistryAccessErrorCode;

  constructor(code: RegistryAccessErrorCode) {
    super(registryAccessMessages[code]);
    this.name = "RegistryAccessError";
    this.code = code;
  }
}

/** Maps any error from registry access to the text a user should see. */
export function registryAccessMessage(error: unknown): string {
  if (error instanceof RegistryAccessError) {
    return registryAccessMessages[error.code];
  }
  return "The registry is unavailable. Try again.";
}

// Where the workspace list stands, as registry access sees it.
export type WorkspaceListState = "loading" | "ready" | "unauthorized";

/** Names why no workspace is selected: the wait expired, the list was refused, or the list has no selection. */
export function unselectedWorkspaceError(
  listState: WorkspaceListState,
  waitExpired: boolean,
): RegistryAccessError {
  if (waitExpired) return new RegistryAccessError("workspace-wait-timeout");
  if (listState === "unauthorized") {
    return new RegistryAccessError("workspace-list-unauthorized");
  }
  return new RegistryAccessError("no-workspace");
}

/** Marks the call span as failed, and logs the fixed message or the word "unexpected", never the raw error text. */
export function reportRegistryAccessFailure(
  span: Span,
  error: unknown,
  log = true,
): void {
  // A cancelled call is not a failure of registry access.
  if (error instanceof Error && error.name === "AbortError") return;
  const code = error instanceof RegistryAccessError ? error.code : "unexpected";
  span.setAttribute("registry.error_code", code);
  span.setStatus({ code: SpanStatusCode.ERROR });
  if (!log) return;
  // Network error text can hold URLs, so only the fixed message is logged.
  const { traceId, spanId } = span.spanContext();
  console.error(
    error instanceof RegistryAccessError
      ? `Registry access failed: ${error.message}`
      : "Registry access failed: unexpected error",
    { trace_id: traceId, span_id: spanId },
  );
}

/** A sign-out is expected, not a failure of registry access. */
export function isSignedOut(error: unknown): boolean {
  return (
    error instanceof RegistryAccessError && error.code === "sign-in-required"
  );
}
