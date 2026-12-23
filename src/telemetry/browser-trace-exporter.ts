import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
import { browserEvents, opaqueId } from "../agent/browser-telemetry";
import { FAILURE_SPANS } from "./registry-failure-spans";

type ExportSpans = Parameters<OTLPTraceExporter["export"]>[0];
type ExportSpan = ExportSpans[number];

/** App spans whose name, route template, method and exception type may leave the browser. */
const failureSpans = Object.values(FAILURE_SPANS);
const knownAppSpans: readonly string[] = failureSpans.map((span) => span.name);
const allowedMethods: readonly string[] = [
  "GET",
  "HEAD",
  "POST",
  "PUT",
  "PATCH",
  "DELETE",
];
const allowedTemplates: readonly string[] = failureSpans.map(
  (span) => span.template,
);

function allowed(list: readonly string[], value: unknown): string | undefined {
  return list.find((item) => item === value);
}

/** Keeps the exception type of each exception event. The message and the stack stay out. */
function exceptionTypesOnly(
  events: ExportSpan["events"],
): ExportSpan["events"] {
  return events
    .filter((event) => event.name === "exception")
    .map((event) => {
      const type = event.attributes?.["exception.type"];
      return {
        name: event.name,
        time: event.time,
        attributes: typeof type === "string" ? { "exception.type": type } : {},
      };
    });
}

/** Last export boundary: auto-instrumentation can capture URLs and exception text. */
export function redactBrowserSpans(spans: ExportSpans): ExportSpans {
  return spans.map((span) => {
    const agentEvent = browserEvents.some(
      (event) => span.name === `agent.browser.${event}`,
    );
    const knownApp = knownAppSpans.includes(span.name);
    const attributes: Record<string, string | number> = {};
    if (agentEvent) {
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
      if (knownApp) {
        const method = allowed(
          allowedMethods,
          span.attributes["http.request.method"],
        );
        if (method) attributes["http.request.method"] = method;
        const template = allowed(
          allowedTemplates,
          span.attributes["url.template"],
        );
        if (template) attributes["url.template"] = template;
      }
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
      name: agentEvent || knownApp ? span.name : "browser.request",
      attributes,
      events: knownApp ? exceptionTypesOnly(span.events) : [],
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
