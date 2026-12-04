import { ZoneContextManager } from "@opentelemetry/context-zone";
import { SafeBrowserTraceExporter } from "./browser-trace-exporter";
import { bestEffort } from "./agent/browser-telemetry";
import { registerInstrumentations } from "@opentelemetry/instrumentation";
import { DocumentLoadInstrumentation } from "@opentelemetry/instrumentation-document-load";
import { FetchInstrumentation } from "@opentelemetry/instrumentation-fetch";
import { XMLHttpRequestInstrumentation } from "@opentelemetry/instrumentation-xml-http-request";
import { resourceFromAttributes } from "@opentelemetry/resources";
import {
  BatchSpanProcessor,
  WebTracerProvider,
} from "@opentelemetry/sdk-trace-web";
import { clientEnv as clientEnvironment, viteMode } from "./env";

const endpoint = clientEnvironment.VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT;

type RuntimeConfigWindow = Window & { __API_BASE_URL__?: string };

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

/** Starts opt-in browser tracing without collecting telemetry when no endpoint is configured. */
export function initializeBrowserTelemetry(): void {
  if (!endpoint) return;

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
            url: traceEndpoint(endpoint),
          }),
        ),
      ],
    });

    provider.register({
      contextManager: new ZoneContextManager(),
    });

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
