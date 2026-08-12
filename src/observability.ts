import { ZoneContextManager } from "@opentelemetry/context-zone";
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
import { registerInstrumentations } from "@opentelemetry/instrumentation";
import { DocumentLoadInstrumentation } from "@opentelemetry/instrumentation-document-load";
import { FetchInstrumentation } from "@opentelemetry/instrumentation-fetch";
import { XMLHttpRequestInstrumentation } from "@opentelemetry/instrumentation-xml-http-request";
import { resourceFromAttributes } from "@opentelemetry/resources";
import {
  BatchSpanProcessor,
  WebTracerProvider,
} from "@opentelemetry/sdk-trace-web";
import { clientEnv, viteMode } from "./env";
import { cast } from "./type-assertions";

const endpoint = clientEnv.VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT;

type RuntimeConfigWindow = Window & { __API_BASE_URL__?: string };

function traceEndpoint(value: string): string {
  return new URL(value, window.location.origin).toString();
}

/** Returns trusted API origins that may receive browser W3C trace context. */
export function tracePropagationOrigins(
  browserOrigin: string,
  apiBaseUrl: string,
): string[] {
  const apiOrigin = new URL(apiBaseUrl || "/", browserOrigin).origin;
  return [...new Set([browserOrigin, apiOrigin])];
}

function configuredApiBaseUrl(): string {
  return cast<RuntimeConfigWindow>(window).__API_BASE_URL__ ?? "";
}

/** Starts opt-in browser tracing without collecting telemetry when no endpoint is configured. */
export function initializeBrowserTelemetry(): void {
  if (!endpoint) return;

  const provider = new WebTracerProvider({
    resource: resourceFromAttributes({
      "service.name": "fideslayer-web",
      "service.version": clientEnv.VITE_APP_VERSION ?? "development",
      "deployment.environment.name": viteMode,
    }),
    spanProcessors: [
      new BatchSpanProcessor(
        new OTLPTraceExporter({
          url: traceEndpoint(endpoint),
        }),
      ),
    ],
  });

  provider.register({
    contextManager: new ZoneContextManager(),
  });

  const propagationOrigins = tracePropagationOrigins(
    window.location.origin,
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
}
