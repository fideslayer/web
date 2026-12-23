import { isSpanContextValid, SpanStatusCode, trace } from "@opentelemetry/api";
import { ApiError } from "../api-client/apiClient";

/** The app span of a failed start of the missing runs. Its name may leave the browser. */
export const START_RUNS_FAILED_SPAN =
  "system.pr_validations.start_missing_runs_failed";

/** A failed start of the missing runs, with the trace id of its span. */
export class StartRunsError extends Error {
  override name = "StartRunsError";

  constructor(
    reason: string,
    readonly traceCode: string | null,
  ) {
    super(reason);
  }
}

/** The registry's own error text. A body that is not JSON error text is not shown or logged. */
function reasonOf(error: unknown) {
  if (error instanceof ApiError && error.message === error.body)
    return `HTTP ${error.status}`;
  return error instanceof Error ? error.message : String(error);
}

/** Records a failed start on an error span and in the console, then returns it for the page. */
export function reportStartFailure(error: unknown) {
  const span = trace
    .getTracer("fideslayer-web")
    .startSpan(START_RUNS_FAILED_SPAN);
  const status = error instanceof ApiError ? error.status : null;
  const reason = reasonOf(error);
  if (status !== null) span.setAttribute("http.response.status_code", status);
  span.recordException({
    name: error instanceof Error ? error.name : typeof error,
    message: reason,
  });
  span.setStatus({ code: SpanStatusCode.ERROR });
  const ids = span.spanContext();
  const traced = isSpanContextValid(ids);
  span.end();
  console.error("Start missing runs failed", {
    status,
    error: error instanceof Error ? error.name : typeof error,
    reason,
    trace_id: traced ? ids.traceId : null,
    span_id: traced ? ids.spanId : null,
  });
  return new StartRunsError(reason, traced ? ids.traceId : null);
}
