import { SpanStatusCode, trace } from "@opentelemetry/api";
import type { Locale } from "./locales";

const tracer = trace.getTracer("fideslayer-i18n");

// Records the failure on an ERROR span, so traces can show it, and logs it with the trace id.
// shortcut: no metric counter. observability.ts registers only a trace provider, so a meter
// would never export. Add one counter here when a MeterProvider is wired.
export function reportLoadFailure(locale: Locale, error: unknown) {
  const failure = error instanceof Error ? error : new Error(String(error));
  const span = tracer.startSpan("i18n.locale_load", {
    attributes: { "i18n.locale": locale },
  });
  span.recordException(failure);
  span.setStatus({ code: SpanStatusCode.ERROR, message: failure.message });
  span.end();
  console.error("Failed to load locale translations.", {
    locale,
    error,
    traceId: span.spanContext().traceId,
  });
}
