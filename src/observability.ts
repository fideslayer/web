import { SpanStatusCode, trace } from "@opentelemetry/api";
import { bestEffort } from "./agent/browser-telemetry";
import { clientEnv as clientEnvironment, viteMode } from "./env";

const endpoint = clientEnvironment.VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT;

type RuntimeConfigWindow = Window & {
  __API_BASE_URL__?: string;
  /** Set by the inline session hint script, which runs before this SDK starts. */
  __flHintError?: unknown;
};

function traceEndpoint(value: string): string {
  return new URL(value, globalThis.location.origin).toString();
}

/**
 * Returns trusted API origins that may receive browser W3C trace context.
 * @param browserOrigin The browser origin that initiated the request.
 * @param apiBaseUrl The configured API base URL.
 * @returns The unique origins allowed for trace propagation.
 */
export function tracePropagationOrigins(
  browserOrigin: string,
  apiBaseUrl: string,
): string[] {
  const apiOrigin = new URL(apiBaseUrl || "/", browserOrigin).origin;
  return [...new Set([browserOrigin, apiOrigin])];
}

function configuredApiBaseUrl(): string {
  return (globalThis as unknown as RuntimeConfigWindow).__API_BASE_URL__ ?? "";
}

/**
 * Runs work after the page load event and an idle slot, so tracing code never blocks first paint.
 * @param start The work to run once the page is idle.
 */
export function whenPageIsIdle(start: () => void): void {
  const scheduleIdle = (): void => {
    if ("requestIdleCallback" in globalThis) requestIdleCallback(start);
    else setTimeout(start, 0);
  };
  if (document.readyState === "complete") scheduleIdle();
  else addEventListener("load", scheduleIdle, { once: true });
}

/**
 * Loads the OpenTelemetry SDK on demand. Spans from before this point are not captured.
 * @param otlpEndpoint The configured OTLP traces endpoint.
 */
async function startBrowserTracing(otlpEndpoint: string): Promise<void> {
  const [
    { ZoneContextManager },
    { SafeBrowserTraceExporter },
    { registerInstrumentations },
    { DocumentLoadInstrumentation },
    { FetchInstrumentation },
    { XMLHttpRequestInstrumentation },
    { resourceFromAttributes },
    { BatchSpanProcessor, WebTracerProvider },
  ] = await Promise.all([
    import("@opentelemetry/context-zone"),
    import("./browser-trace-exporter"),
    import("@opentelemetry/instrumentation"),
    import("@opentelemetry/instrumentation-document-load"),
    import("@opentelemetry/instrumentation-fetch"),
    import("@opentelemetry/instrumentation-xml-http-request"),
    import("@opentelemetry/resources"),
    import("@opentelemetry/sdk-trace-web"),
  ]);

  bestEffort(() => {
    const provider = new WebTracerProvider({
      resource: resourceFromAttributes({
        "service.name": "fideslayer-web",
        "service.version": clientEnvironment.VITE_APP_VERSION ?? "development",
        "deployment.environment.name": viteMode,
      }),
      spanProcessors: [
        new BatchSpanProcessor(
          new SafeBrowserTraceExporter({
            url: traceEndpoint(otlpEndpoint),
          }),
        ),
      ],
    });

    provider.register({
      contextManager: new ZoneContextManager(),
    });

    // The inline hint script runs before the SDK, so it parks its failure on window.
    const hintWindow = globalThis as unknown as RuntimeConfigWindow;
    if (hintWindow.__flHintError !== undefined) {
      const span = trace
        .getTracer("fideslayer-web")
        .startSpan("sign-in card session hint");
      span.recordException(hintWindow.__flHintError as Error);
      span.setStatus({ code: SpanStatusCode.ERROR });
      span.end();
      delete hintWindow.__flHintError;
    }

    const propagationOrigins = tracePropagationOrigins(
      globalThis.location.origin,
      configuredApiBaseUrl(),
    );

    registerInstrumentations({
      instrumentations: [
        new DocumentLoadInstrumentation(),
        new FetchInstrumentation({
          ignoreUrls: ["/v1/traces"],
          propagateTraceHeaderCorsUrls: propagationOrigins,
        }),
        new XMLHttpRequestInstrumentation({
          ignoreUrls: ["/v1/traces"],
          propagateTraceHeaderCorsUrls: propagationOrigins,
        }),
      ],
    });
  });
}

/**
 * Starts opt-in browser tracing after first paint, without collecting telemetry when no endpoint is configured.
 */
export function initializeBrowserTelemetry(): void {
  if (!endpoint) return;
  const otlpEndpoint = endpoint;

  whenPageIsIdle(() => {
    // Tracing stays optional, but a failed chunk load must stay visible.
    startBrowserTracing(otlpEndpoint).catch((error: unknown) => {
      console.error("Browser tracing failed to start", error);
    });
  });
}
