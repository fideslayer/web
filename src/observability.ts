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

const endpoint = clientEnv.VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT;

function traceEndpoint(value: string): string {
  return new URL(value, window.location.origin).toString();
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

  registerInstrumentations({
    instrumentations: [
      new DocumentLoadInstrumentation(),
      new FetchInstrumentation({
        ignoreUrls: ["/v1/traces"],
        propagateTraceHeaderCorsUrls: [window.location.origin],
      }),
      new XMLHttpRequestInstrumentation({
        ignoreUrls: ["/v1/traces"],
        propagateTraceHeaderCorsUrls: [window.location.origin],
      }),
    ],
  });
}
