import { ApiError } from "../api-client/apiClient";
import {
  NoWorkspaceError,
  RegistryAccessError,
  RegistrySignedOutError,
} from "../registry/registry-errors";
import {
  recordFailureSpan,
  registryTraceId,
} from "../observability/trace-code";

export type ArtifactCause =
  | "signedOut"
  | "noWorkspace"
  | "refused"
  | "missing"
  | "server"
  | "offline"
  | "broken";

/** Why a file did not load, and the code and span ids that tie the screen to the log and the trace. */
export type ArtifactFailure = {
  reason: ArtifactCause;
  traceCode: string;
  traceId: string | null;
  spanId: string | null;
};

export class ArtifactError extends Error {
  readonly reason: ArtifactCause;
  readonly registryTraceId: string | null;
  constructor(
    message: string,
    reason: ArtifactCause,
    registryTraceId: string | null = null,
  ) {
    super(message);
    this.reason = reason;
    this.registryTraceId = registryTraceId;
  }
}

export function causeOfStatus(status: number): ArtifactCause {
  if (status === 401) return "signedOut";
  if (status === 403) return "refused";
  if (status === 404) return "missing";
  return "server";
}

// The one mapper for the file read and the list read. An error not listed here is a broken file.
export function causeOf(error: unknown): ArtifactCause {
  if (error instanceof ArtifactError) return error.reason;
  if (error instanceof ApiError) return causeOfStatus(error.status);
  if (error instanceof RegistrySignedOutError) return "signedOut";
  if (error instanceof NoWorkspaceError) return "noWorkspace";
  if (error instanceof RegistryAccessError) return "server";
  // fetch rejects with a TypeError when no connection reaches the registry.
  if (error instanceof TypeError) return "offline";
  return "broken";
}

// Records the failure as an artifact_failed span. The span carries the cause word only.
export function failureOf(error: unknown): ArtifactFailure {
  const reason = causeOf(error);
  const registryTrace =
    error instanceof ArtifactError
      ? error.registryTraceId
      : error instanceof ApiError
        ? registryTraceId(error.body)
        : null;
  const span = recordFailureSpan("artifact_failed", reason);
  return {
    reason,
    traceCode: registryTrace ?? span.traceCode,
    traceId: span.traceId,
    spanId: span.spanId,
  };
}

// The log holds the cause, the trace code and the span ids only. Never the token, a header or the response body.
export function logArtifactFailure(failure: ArtifactFailure): void {
  console.error("Artifact unavailable", {
    reason: failure.reason,
    traceCode: failure.traceCode,
    trace_id: failure.traceId,
    span_id: failure.spanId,
  });
}
