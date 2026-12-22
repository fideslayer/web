import { bestEffort } from "../agent/browser-telemetry";
import {
  currentRegistryAccess,
  onRegistryAccessMinted,
} from "../registry/registry-access";
import { clientEnv as clientEnvironment, viteMode } from "../env";

const endpoint = clientEnvironment.VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT;

// Origins that receive W3C trace context. The instrumentations read this array on each request,
// so origins added later reach them too. The auth service is never listed.
const traceOrigins: string[] = [];

function traceEndpoint(value: string): string {
  return new URL(value, globalThis.location.origin).toString();
}

/**
 * Returns the origins that may receive browser W3C trace context: the page and the registry.
 * @param browserOrigin The browser origin that initiated the request.
 * @param registryBaseUrl The registry base URL, or "" for the same origin.
 * @returns The unique origins allowed for trace propagation.
 */
export function tracePropagationOrigins(
  browserOrigin: string,
  registryBaseUrl: string,
): string[] {
  const registryOrigin = new URL(registryBaseUrl || "/", browserOrigin).origin;
  return [...new Set([browserOrigin, registryOrigin])];
}

/** Adds the origins of the registry in use. The registry is per workspace, so this runs per token. */
function allowCurrentRegistry(): void {
  const registryBaseUrl = currentRegistryAccess()?.baseUrl ?? "";
  for (const origin of tracePropagationOrigins(
    globalThis.location.origin,
    registryBaseUrl,
  ))
    if (!traceOrigins.includes(origin)) traceOrigins.push(origin);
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
    import("../telemetry/browser-trace-exporter"),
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

    // A token minted before this point is read now; later mints add their registry.
    allowCurrentRegistry();
    onRegistryAccessMinted(allowCurrentRegistry);

    registerInstrumentations({
      instrumentations: [
        new DocumentLoadInstrumentation(),
        new FetchInstrumentation({
          ignoreUrls: ["/v1/traces"],
          propagateTraceHeaderCorsUrls: traceOrigins,
        }),
        new XMLHttpRequestInstrumentation({
          ignoreUrls: ["/v1/traces"],
          propagateTraceHeaderCorsUrls: traceOrigins,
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
