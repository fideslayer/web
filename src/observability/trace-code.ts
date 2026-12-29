import { isSpanContextValid, SpanStatusCode, trace } from "@opentelemetry/api";

export type FailureSpan = {
  traceCode: string;
  traceId: string | null;
  spanId: string | null;
};

// No tracer provider is registered, so the code comes from random bytes. The screen still gets a code.
function randomCode(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(6)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  )
    .join("")
    .toUpperCase();
}

/**
 * Records one failure as a span. Its trace id gives the code, so the screen, the log and the span match.
 * @param name the fixed span name
 * @param cause a fixed cause word, never error text
 * @returns the code, and the ids of the span when one is valid
 */
export function recordFailureSpan(name: string, cause: string): FailureSpan {
  const span = trace
    .getTracer("web-failures")
    .startSpan(name, { attributes: { cause } });
  span.setStatus({ code: SpanStatusCode.ERROR });
  span.end();
  const context = span.spanContext();
  if (!isSpanContextValid(context))
    return { traceCode: randomCode(), traceId: null, spanId: null };
  return {
    traceCode: context.traceId.slice(0, 12).toUpperCase(),
    traceId: context.traceId,
    spanId: context.spanId,
  };
}

/** A short code the person can quote when they report a problem. */
export function newTraceCode(): string {
  return recordFailureSpan("trace_code", "unknown").traceCode;
}

/** The trace id the registry puts in an error body, or null when the body has none. */
export function registryTraceId(body: string): string | null {
  try {
    const parsed: unknown = JSON.parse(body);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "trace_id" in parsed &&
      typeof parsed.trace_id === "string"
    ) {
      return parsed.trace_id;
    }
  } catch {
    // Not JSON: no registry trace id.
  }
  return null;
}
