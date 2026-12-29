import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
import { browserEvents, opaqueId } from "../agent/browser-telemetry";

type ExportSpans = Parameters<OTLPTraceExporter["export"]>[0];

const signInRequest = [
  ["http.route", "/api/v1/client-auth/diagnostics"],
  ["http.request.method", "POST"],
] as const;

/** Last export boundary: auto-instrumentation can capture URLs and exception text. */
export function redactBrowserSpans(spans: ExportSpans): ExportSpans {
  return spans.map((span) => {
    const agentEvent = browserEvents.some(
      (event) => span.name === `agent.browser.${event}`,
    );
    const signInFailure = span.name === "sign_in_failed";
    const artifactFailure = span.name === "artifact_failed";
    const attributes: Record<string, string | number> = {};
    if (artifactFailure) {
      // A fixed cause word from the artifact mapper, never a path, URL or error text.
      const cause = span.attributes["cause"];
      if (typeof cause === "string" && /^[A-Za-z]{1,16}$/.test(cause))
        attributes["cause"] = cause;
    } else if (signInFailure) {
      const failure = span.attributes["auth.failure"];
      // A fixed word from the registry contract, never provider text.
      if (typeof failure === "string" && /^[a-z_]{1,32}$/.test(failure))
        attributes["auth.failure"] = failure;
      const correlationId = opaqueId(span.attributes["correlation.id"]);
      if (correlationId) attributes["correlation.id"] = correlationId;
      // Exact values only: a URL or any other route never passes.
      for (const [key, value] of signInRequest)
        if (span.attributes[key] === value) attributes[key] = value;
    } else if (agentEvent) {
      for (const key of ["runId", "threadId", "previousThreadId"]) {
        const value = opaqueId(span.attributes[key]);
        if (value) attributes[key] = value;
      }
      for (const key of [
        "duration_ms",
        "message_count",
        "expected_count",
        "previous_count",
        "content_count",
      ]) {
        const value = span.attributes[key];
        if (typeof value === "number" && Number.isFinite(value) && value >= 0)
          attributes[key] = Math.min(value, Number.MAX_SAFE_INTEGER);
      }
    }
    if (!agentEvent) {
      const status =
        span.attributes["http.status_code"] ??
        span.attributes["http.response.status_code"];
      if (
        typeof status === "number" &&
        Number.isInteger(status) &&
        status >= 100 &&
        status <= 599
      )
        attributes["http.response.status_code"] = status;
    }
    return {
      kind: span.kind,
      spanContext: () => span.spanContext(),
      parentSpanContext: span.parentSpanContext,
      startTime: span.startTime,
      endTime: span.endTime,
      duration: span.duration,
      ended: span.ended,
      resource: span.resource,
      instrumentationScope: span.instrumentationScope,
      droppedAttributesCount: span.droppedAttributesCount,
      droppedEventsCount: span.droppedEventsCount,
      droppedLinksCount: span.droppedLinksCount,
      name:
        agentEvent || signInFailure || artifactFailure
          ? span.name
          : "browser.request",
      attributes,
      events: [],
      links: [],
      status: { code: span.status.code },
    };
  });
}

/** Preserve OTLP transport while excluding URLs, payloads, exceptions, and arbitrary labels. */
export class SafeBrowserTraceExporter extends OTLPTraceExporter {
  override export(
    spans: ExportSpans,
    callback: Parameters<OTLPTraceExporter["export"]>[1],
  ): void {
    super.export(redactBrowserSpans(spans), callback);
  }
}
