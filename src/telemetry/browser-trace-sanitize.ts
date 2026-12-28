import type { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";

type ExportSpans = Parameters<OTLPTraceExporter["export"]>[0];
export type ExportEvent = ExportSpans[number]["events"][number];

// Registry codes are fixed lowercase identifiers, so they are safe to export.
const SAFE_CODE = /^[a-z-]{1,40}$/;
// An exception type is a class name or a code. An exception message is free text, so it is never exported.
const SAFE_TYPE = /^[A-Za-z][A-Za-z0-9_.]{0,99}$/;

export function isSafeCode(value: unknown): value is string {
  return typeof value === "string" && SAFE_CODE.test(value);
}

// Kept on automatic HTTP spans: the HTTP method and status, a route template (identifiers become `:id`),
// the registry host (`server.address`), and fixed registry codes. Kept events: `registry.no_workspace`
// with its code, and `exception` with its type. Exception messages and stacks are never exported.
/** Keeps exception events and registry diagnostics, each with only the fields listed here. */
export function keptEvents(events: ExportEvent[]): ExportEvent[] {
  const kept: ExportEvent[] = [];
  for (const event of events) {
    const attributes: Record<string, string> = {};
    if (event.name === "exception") {
      const type = event.attributes?.["exception.type"];
      if (typeof type === "string" && SAFE_TYPE.test(type))
        attributes["exception.type"] = type;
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
