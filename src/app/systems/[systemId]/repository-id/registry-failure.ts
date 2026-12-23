import { isSpanContextValid, SpanStatusCode, trace } from "@opentelemetry/api";
import { ApiError } from "../../../../api-client/apiClient";
import { getRegistryAccess } from "../../../../registry/registry-access";
import { FAILURE_SPANS } from "../../../../telemetry/registry-failure-spans";

export type FailureKind =
  "network" | "access" | "server" | "refused" | "not_linked" | "other";

/** The one error type of the registry calls that this feature reports. */
export class RegistryFailure extends Error {
  override name = "RegistryFailure";
  /** The trace id of the failure span. Null while tracing is off. */
  traceCode: string | null = null;

  constructor(
    readonly kind: FailureKind,
    readonly status: number | null,
    readonly errorName: string,
    reason: string,
  ) {
    super(reason);
  }
}

function kindOf(error: unknown, status: number | null): FailureKind {
  if (status === 401 || status === 403) return "access";
  if (status !== null) return status >= 500 ? "server" : "refused";
  // fetch rejects with a TypeError. The message differs by browser: Chrome, Firefox, Safari.
  return error instanceof TypeError &&
    /^(Failed to fetch|NetworkError |Load failed)/.test(error.message)
    ? "network"
    : "other";
}

/** Maps any thrown value to a RegistryFailure. */
export function toRegistryFailure(error: unknown): RegistryFailure {
  if (error instanceof RegistryFailure) return error;
  const status = error instanceof ApiError ? error.status : null;
  return new RegistryFailure(
    kindOf(error, status),
    status,
    error instanceof Error ? error.name : typeof error,
    error instanceof Error ? error.message : String(error),
  );
}

/** Runs a registry call. A failure to get registry access is "access", unless the network failed. */
export async function callRegistry<T>(call: () => Promise<T>): Promise<T> {
  try {
    await getRegistryAccess();
  } catch (error) {
    const failure = toRegistryFailure(error);
    if (failure.kind === "network") throw failure;
    throw new RegistryFailure(
      "access",
      failure.status,
      failure.errorName,
      failure.message,
    );
  }
  try {
    return await call();
  } catch (error) {
    throw toRegistryFailure(error);
  }
}

/**
 * Records a failure on its own error span and writes one console line with the trace ids.
 * An unlinked repository is a warning, not an error, on the console.
 * @param operation which call failed
 * @param error the thrown value
 * @returns the failure, with its trace code
 */
export function reportFailure(
  operation: keyof typeof FAILURE_SPANS,
  error: unknown,
): RegistryFailure {
  const failure = toRegistryFailure(error);
  const { name, method, template } = FAILURE_SPANS[operation];
  const span = trace.getTracer("fideslayer-web").startSpan(name);
  span.setAttribute("http.request.method", method);
  span.setAttribute("url.template", template);
  if (failure.status !== null)
    span.setAttribute("http.response.status_code", failure.status);
  span.recordException({ name: failure.errorName, message: failure.message });
  span.setStatus({ code: SpanStatusCode.ERROR });
  const ids = span.spanContext();
  const traced = isSpanContextValid(ids);
  failure.traceCode = traced ? ids.traceId : null;
  span.end();
  const log = failure.kind === "not_linked" ? console.warn : console.error;
  log(name, {
    kind: failure.kind,
    status: failure.status,
    error: failure.errorName,
    reason: failure.message,
    trace_id: failure.traceCode,
    span_id: traced ? ids.spanId : null,
  });
  return failure;
}
