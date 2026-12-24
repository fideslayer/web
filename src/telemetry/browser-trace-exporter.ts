import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
import { browserEvents, opaqueId } from "../agent/browser-telemetry";

type ExportSpans = Parameters<OTLPTraceExporter["export"]>[0];

const noticeSpanName = "settings.environment_prompts.save_notice";

/** Last export boundary: auto-instrumentation can capture URLs and exception text. */
export function redactBrowserSpans(spans: ExportSpans): ExportSpans {
  return spans.map((span) => {
    const agentEvent = browserEvents.some(
      (event) => span.name === `agent.browser.${event}`,
    );
    const noticeSpan = span.name === noticeSpanName;
    const attributes: Record<string, string | number> = {};
    if (agentEvent || noticeSpan) {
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
        "notice_count",
      ]) {
        const value = span.attributes[key];
        if (typeof value === "number" && Number.isFinite(value) && value >= 0)
          attributes[key] = Math.min(value, Number.MAX_SAFE_INTEGER);
      }
    } else {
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
      name: agentEvent || noticeSpan ? span.name : "browser.request",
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
