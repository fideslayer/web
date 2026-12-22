import {
  context,
  isSpanContextValid,
  trace,
  type Attributes,
  type Context,
} from "@opentelemetry/api";
import { clientEnv } from "../env";

export const browserEvents = [
  "initialized",
  "submitted",
  "started",
  "first_content",
  "dom_received",
  "completed",
  "empty",
  "failed",
  "aborted",
  "interrupted",
  "finalized_unknown",
  "stalled",
  "receipt_missing",
  "disposed",
  "history_loaded",
  "history_mismatch",
  "history_expected_unknown",
  "history_missing",
  "history_replaced",
] as const;
export type BrowserEvent = (typeof browserEvents)[number];
type BrowserReceipt = {
  runId?: string;
  threadId?: string;
  previousThreadId?: string;
  previous_count?: number;
  duration_ms?: number;
  message_count?: number;
  expected_count?: number;
  content_count?: number;
};
export type BrowserEmitter = (
  event: BrowserEvent,
  receipt: BrowserReceipt,
  parent?: Context,
) => void;

/** Accept only bounded opaque SDK identifiers; never substitute user-supplied labels. */
export function opaqueId(value: unknown): string | undefined {
  return typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value,
    )
    ? value
    : undefined;
}

/** Observability must never escape into a subscriber, React effect, or timer. */
export function bestEffort(work: () => void): void {
  try {
    work();
  } catch (error) {
    /* Telemetry is intentionally lossy. Only the error name and the active trace ids are logged, once. */
    const spanContext = trace.getActiveSpan()?.spanContext();
    const live =
      spanContext && isSpanContextValid(spanContext) ? spanContext : null;
    console.warn("Browser telemetry dropped an event", {
      name: error instanceof Error ? error.name : "unknown",
      trace_id: live?.traceId ?? null,
      span_id: live?.spanId ?? null,
    });
  }
}

export const emitBrowserReceipt: BrowserEmitter = (event, receipt, parent) => {
  bestEffort(() => {
    if (!clientEnv.VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT) return;
    const attributes: Attributes = {};
    for (const key of ["runId", "threadId", "previousThreadId"] as const) {
      const value = opaqueId(receipt[key]);
      if (value) attributes[key] = value;
    }
    for (const key of [
      "duration_ms",
      "message_count",
      "expected_count",
      "previous_count",
      "content_count",
    ] as const) {
      const value = receipt[key];
      if (typeof value === "number" && Number.isFinite(value) && value >= 0)
        attributes[key] = Math.min(value, Number.MAX_SAFE_INTEGER);
    }
    if (!browserEvents.includes(event)) return;
    const span = trace
      .getTracer("fideslayer-agent-browser")
      .startSpan(
        `agent.browser.${event}`,
        { attributes },
        parent ?? context.active(),
      );
    span.end();
  });
};
