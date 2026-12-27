import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
import { browserEvents, opaqueId } from "../agent/browser-telemetry";
import { routeTemplateFor } from "../observability/route-template";
import {
  isSafeCode,
  keptEvents,
  type ExportEvent,
} from "./browser-trace-sanitize";

type ExportSpans = Parameters<OTLPTraceExporter["export"]>[0];

// Automatic spans keep their generic names. Anything else is replaced, because names can carry URLs or labels.
const SAFE_SPAN_NAME =
  /^(HTTP (GET|HEAD|POST|PUT|PATCH|DELETE|OPTIONS)|documentLoad|documentFetch|resourceFetch|getRegistryAccess|registry\.workspace_wait_timeout)$/;
const HTTP_METHODS = new Set([
  "GET",
  "HEAD",
  "POST",
  "PUT",
  "PATCH",
  "DELETE",
  "OPTIONS",
]);
const HOSTNAME = /^[a-z0-9.-]{1,253}$/i;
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
    const attributes: Record<string, string | number> = {};
    let events: ExportEvent[] = [];
    if (signInFailure) {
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
    // A sign-in failure span keeps only the fixed values above and its status.
    if (!agentEvent && !signInFailure) {
      const method =
        span.attributes["http.request.method"] ??
        span.attributes["http.method"];
      if (typeof method === "string" && HTTP_METHODS.has(method.toUpperCase()))
        attributes["http.request.method"] = method.toUpperCase();
      // The route template keeps the shape of the path and drops identifiers, the query, and the origin.
      const rawUrl = span.attributes["url.full"] ?? span.attributes["http.url"];
      const template =
        typeof rawUrl === "string" ? routeTemplateFor(rawUrl) : undefined;
      if (template) attributes["url.template"] = template;
      // The registry host is kept without a path, so a trace shows which origin was called.
      const host = span.attributes["server.address"];
      if (typeof host === "string" && HOSTNAME.test(host))
        attributes["server.address"] = host;
      for (const key of ["registry.error_code", "registry.token_cache"]) {
        const value = span.attributes[key];
        if (typeof value === "string" && isSafeCode(value))
          attributes[key] = value;
      }
      events = keptEvents(span.events);
    }
    const name =
      agentEvent || signInFailure
        ? span.name
        : SAFE_SPAN_NAME.test(span.name)
          ? span.name
          : "browser.request";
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
      name,
      attributes,
      events,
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
