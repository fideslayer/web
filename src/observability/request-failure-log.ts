import { isSpanContextValid, SpanStatusCode, trace } from "@opentelemetry/api";
import { parseApiError } from "../api-client/apiClient";

// ponytail: a part that is not lower-case words is taken as an id; an all-letter id would pass.
// Artifact paths hold file and folder names, so they are one route.
function routePattern(url: string) {
  const { pathname } = new URL(url, globalThis.location?.origin);
  if (pathname.startsWith("/artifacts/")) return "/artifacts/:path";
  return pathname
    .split("/")
    .map((part) => (/^([a-z]+([_-][a-z]+)*|v\d+)?$/.test(part) ? part : ":id"))
    .join("/");
}

/**
 * The one log of a failed request. It wraps the global fetch, below every client. The fetch
 * instrumentation wraps this in turn, so the active span here is the span of the request.
 */
export function logFailedRequests(): void {
  const send = globalThis.fetch.bind(globalThis);
  globalThis.fetch = async (input, init) => {
    const span = trace.getActiveSpan();
    const report = (error: string, status?: number, serverId?: string) => {
      span?.setStatus({ code: SpanStatusCode.ERROR });
      const own = span?.spanContext();
      const ids = own && isSpanContextValid(own) ? own : undefined;
      const request = input instanceof Request ? input : undefined;
      // No URL, query, body, message or token.
      const fields = {
        error,
        status,
        method: init?.method ?? request?.method ?? "GET",
        route: routePattern(request?.url ?? String(input)),
        trace_id: serverId ?? ids?.traceId,
        span_id: ids?.spanId,
      };
      if (status && status < 500) console.warn("request failed", fields);
      else console.error("request failed", fields);
    };
    let response: Response;
    try {
      response = await send(input, init);
    } catch (error) {
      const name = error instanceof Error ? error.name : "unknown";
      // An AbortError is the caller cancelling.
      if (name !== "AbortError") report(name);
      throw error;
    }
    if (response.status >= 400) {
      const body = await response
        .clone()
        .text()
        .catch(() => "");
      const { traceId } = parseApiError(body, response.status);
      report("HttpError", response.status, traceId);
    }
    return response;
  };
}
