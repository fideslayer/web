import type { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";

type ExportSpans = Parameters<OTLPTraceExporter["export"]>[0];
export type ExportEvent = ExportSpans[number]["events"][number];

const MAX_EXCEPTION_TEXT = 200;
// Registry codes are fixed lowercase identifiers, so they are safe to export.
const SAFE_CODE = /^[a-z-]{1,40}$/;

export function isSafeCode(value: unknown): value is string {
  return typeof value === "string" && SAFE_CODE.test(value);
}

/** Keeps the exception type and a shortened message, with URLs and bearer credentials removed. */
function sanitizeExceptionText(
  value: unknown,
  limit: number,
): string | undefined {
  if (typeof value !== "string") return undefined;
  return value
    .replace(/[a-z][a-z0-9+.-]*:\/\/\S+/gi, "[url]")
    .replace(/bearer\s+\S+/gi, "Bearer [redacted]")
    .slice(0, limit);
}

/** Keeps exception events and registry diagnostics, each with only the fields listed here. */
export function keptEvents(events: ExportEvent[]): ExportEvent[] {
  const kept: ExportEvent[] = [];
  for (const event of events) {
    const attributes: Record<string, string> = {};
    if (event.name === "exception") {
      const type = sanitizeExceptionText(
        event.attributes?.["exception.type"],
        100,
      );
      const message = sanitizeExceptionText(
        event.attributes?.["exception.message"],
        MAX_EXCEPTION_TEXT,
      );
      if (type) attributes["exception.type"] = type;
      if (message) attributes["exception.message"] = message;
    } else if (event.name === "registry.no_workspace") {
      const code = event.attributes?.["registry.error_code"];
      if (typeof code === "string" && isSafeCode(code))
        attributes["registry.error_code"] = code;
    } else {
      continue;
    }
    kept.push({
      name: event.name,
      time: event.time,
      attributes,
      droppedAttributesCount: 0,
    });
  }
  return kept;
}
